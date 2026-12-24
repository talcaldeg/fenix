package io.github.talcaldeg.fenix.lector;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.OpenableColumns;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Bridge;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.security.PublicKey;
import java.security.cert.CertificateFactory;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;

/**
 * Lo que el lector (lector/lector.js) le pide a Android y no tiene la web:
 * - EPUB abiertos con «Abrir con Lector Fénix» (WhatsApp, Archivos): se copian a la caché de la app y
 *   quedan en espera hasta que el lector los pida con pendientes(); el evento «lectorArchivo» le avisa.
 * - Botones de volumen para pasar página, solo mientras hay un libro abierto (volumen({activo})).
 * - Pantalla completa de Android (pantallaCompleta({activa})).
 * - Recursos web firmados (prepararLector). Solo los cambios nativos abren el APK en el navegador.
 * - Altura de las barras del sistema (insets()), para no dibujar debajo de la hora.
 * Desde JS se llama con Capacitor.nativePromise("LectorFenix", "<método>", {...}).
 */
@CapacitorPlugin(name = "LectorFenix")
public class LectorFenix extends Plugin {

    static volatile boolean volumen = false;
    static volatile boolean completa = false;
    private static final List<JSObject> pendientes = new ArrayList<>();
    private static final ExecutorService descargas = Executors.newSingleThreadExecutor();
    private static final String RELEASE = "https://github.com/talcaldeg/fenix/releases/download/lector-v";

    private VersionesWeb versiones() {
        return ((MainActivity) getActivity()).versiones;
    }

    @PluginMethod
    public void info(PluginCall call) {
        JSObject r = new JSObject();
        try {
            PackageInfo p = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            r.put("versionCode", p.versionCode);
            r.put("versionName", p.versionName);
            VersionesWeb v = versiones();
            if (v != null) {
                if (Boolean.TRUE.equals(call.getBoolean("bibliotecaLista", false))) {
                    v.confirmar();
                    android.util.Log.i("LECTOR", "lector listo " + v.activa + " apk " + v.apk);
                }
                r.put("interfaz", v.interfaz);
                r.put("lector", v.activa);
                r.put("fallida", v.fallida);
            }
        } catch (Exception e) {
            call.reject("No se pudo comprobar la versión del lector", e);
            return;
        }
        call.resolve(r);
    }

    // Alto de la barra de estado y de la de navegación, en px de CSS. Android 15 dibuja la app debajo de
    // ellas y la WebView no siempre lo informa en env(safe-area-inset-*): el lector usa estos valores para
    // que la hora y la batería no queden encima del logo.
    @PluginMethod
    public void insets(PluginCall call) {
        Activity a = getActivity();
        a.runOnUiThread(() -> {
            JSObject r = new JSObject();
            WindowInsetsCompat w = ViewCompat.getRootWindowInsets(a.getWindow().getDecorView());
            float d = a.getResources().getDisplayMetrics().density;
            // Al entrar en lectura, la animación de las barras puede tardar más que abrir el libro.
            // Medir desde el inicio el área final, respetando siempre el recorte de la cámara.
            int tipos = WindowInsetsCompat.Type.displayCutout();
            if (!completa) tipos |= WindowInsetsCompat.Type.systemBars();
            Insets i = w == null ? Insets.NONE : w.getInsets(tipos);
            r.put("arriba", Math.round(i.top / d));
            r.put("abajo", Math.round(i.bottom / d));
            r.put("izquierda", Math.round(i.left / d));
            r.put("derecha", Math.round(i.right / d));
            call.resolve(r);
        });
    }

    // Solo se aceptan recursos firmados con la misma llave que el APK instalado.
    private static PublicKey claveInstalada(Context ctx) throws Exception {
        PackageManager pm = ctx.getPackageManager();
        byte[] certificado;
        if (Build.VERSION.SDK_INT >= 28) {
            PackageInfo p = pm.getPackageInfo(ctx.getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
            certificado = p.signingInfo.getApkContentsSigners()[0].toByteArray();
        } else {
            certificado = pm.getPackageInfo(ctx.getPackageName(), PackageManager.GET_SIGNATURES).signatures[0].toByteArray();
        }
        return CertificateFactory.getInstance("X.509")
                .generateCertificate(new ByteArrayInputStream(certificado)).getPublicKey();
    }

    private static byte[] descargarWeb(int version, String interfaz) throws IOException {
        URL url = new URL(RELEASE + version + "/lector-web-" + interfaz + ".fenix");
        for (int salto = 0; salto < 4; salto++) {
            HttpsURLConnection c = (HttpsURLConnection) url.openConnection();
            try {
                c.setConnectTimeout(10000);
                c.setReadTimeout(15000);
                c.setInstanceFollowRedirects(false);
                int estado = c.getResponseCode();
                if (estado == 301 || estado == 302 || estado == 303 || estado == 307 || estado == 308) {
                    url = new URL(url, c.getHeaderField("Location"));
                    if (!"https".equals(url.getProtocol()) || !"release-assets.githubusercontent.com".equals(url.getHost()))
                        throw new IOException("Redirección inválida");
                    continue;
                }
                if (estado != 200 || c.getContentLengthLong() > PaqueteLector.MAX_PAQUETE)
                    throw new IOException("Descarga no disponible");
                try (InputStream entrada = c.getInputStream()) {
                    ByteArrayOutputStream datos = new ByteArrayOutputStream();
                    byte[] buf = new byte[16384];
                    int n;
                    while ((n = entrada.read(buf)) != -1) {
                        if (datos.size() + n > PaqueteLector.MAX_PAQUETE) throw new IOException("Archivo demasiado grande");
                        datos.write(buf, 0, n);
                    }
                    return datos.toByteArray();
                }
            } finally {
                c.disconnect();
            }
        }
        throw new IOException("Demasiadas redirecciones");
    }

    @PluginMethod
    public void prepararLector(PluginCall call) {
        int version = call.getInt("version", 0);
        VersionesWeb v = versiones();
        if (v == null || version <= Math.max(v.activa, v.fallida)) {
            call.reject("Versión inválida");
            return;
        }
        Context ctx = getContext().getApplicationContext();
        // Capacitor serializa las llamadas al plugin. La red no debe atrasar volumen ni «Abrir con».
        descargas.execute(() -> {
            try {
                v.preparar(descargarWeb(version, v.interfaz), claveInstalada(ctx), version);
                call.resolve();
            } catch (Exception e) {
                call.reject("No se pudo obtener un lector verificado", e);
            }
        });
    }

    @PluginMethod
    public void aplicarLector(PluginCall call) {
        Activity a = getActivity();
        call.resolve();
        a.runOnUiThread(a::recreate);
    }

    // La instalación de una versión nativa sigue a cargo del navegador y de Android.
    @PluginMethod
    public void actualizar(PluginCall call) {
        int version = call.getInt("version", 0);
        if (version < 1 || (versiones() != null && version <= versiones().activa)) {
            call.reject("Versión inválida");
            return;
        }
        String url = RELEASE + version + "/lector-fenix-1." + version + ".apk";
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void pendientes(PluginCall call) {
        JSArray lista = new JSArray();
        synchronized (pendientes) {
            for (JSObject o : pendientes) lista.put(o);
            pendientes.clear();
        }
        JSObject r = new JSObject();
        r.put("archivos", lista);
        call.resolve(r);
    }

    // El lector ya guardó el libro en su biblioteca: se borra la copia de la caché.
    @PluginMethod
    public void descartar(PluginCall call) {
        String ruta = call.getString("ruta", "");
        File f = new File(ruta);
        File dir = new File(getContext().getCacheDir(), "entrantes");
        if (f.getParentFile() != null && f.getParentFile().equals(dir)) f.delete();
        call.resolve();
    }

    // Hitos del lector al logcat (etiqueta LECTOR), para app/probar_emulador.sh: el APK firmado no pasa
    // la consola de la WebView al logcat.
    @PluginMethod
    public void hito(PluginCall call) {
        android.util.Log.i("LECTOR", call.getString("t", ""));
        call.resolve();
    }

    @PluginMethod
    public void volumen(PluginCall call) {
        volumen = Boolean.TRUE.equals(call.getBoolean("activo", false));
        call.resolve();
    }

    @PluginMethod
    public void pantallaCompleta(PluginCall call) {
        completa = Boolean.TRUE.equals(call.getBoolean("activa", false));
        Activity a = getActivity();
        a.runOnUiThread(() -> aplicarPantalla(a));
        call.resolve();
    }

    static void aplicarPantalla(Activity a) {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(a.getWindow(), a.getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        if (completa) c.hide(WindowInsetsCompat.Type.systemBars());
        else c.show(WindowInsetsCompat.Type.systemBars());
    }

    // Un EPUB que llega de otra app: VIEW (Archivos, WhatsApp «Abrir con») o SEND (Compartir).
    static void recibir(Context ctx, Bridge bridge, Intent intent) {
        if (intent == null) return;
        Uri uri = null;
        if (Intent.ACTION_VIEW.equals(intent.getAction())) uri = intent.getData();
        else if (Intent.ACTION_SEND.equals(intent.getAction())) uri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
        if (uri == null) return;
        final Uri origen = uri;
        // Que el mismo intent no se vuelva a importar al recrear la actividad (girar la pantalla).
        intent.setAction(Intent.ACTION_MAIN);
        intent.setData(null);
        new Thread(() -> {
            JSObject o = new JSObject();
            try {
                String nombre = nombreDe(ctx, origen);
                File dir = new File(ctx.getCacheDir(), "entrantes");
                dir.mkdirs();
                File destino = new File(dir, System.currentTimeMillis() + "-" + nombre.replaceAll("[^\\p{L}\\p{N}._ -]", "_"));
                try (InputStream in = ctx.getContentResolver().openInputStream(origen); OutputStream out = new FileOutputStream(destino)) {
                    if (in == null) throw new Exception("sin datos");
                    byte[] buf = new byte[65536];
                    int n;
                    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                }
                o.put("ruta", destino.getAbsolutePath());
                o.put("nombre", nombre);
            } catch (Exception e) {
                o.put("error", String.valueOf(e.getMessage()));
                o.put("nombre", origen.getLastPathSegment());
            }
            synchronized (pendientes) {
                pendientes.add(o);
            }
            if (bridge != null) bridge.triggerWindowJSEvent("lectorArchivo");
        }).start();
    }

    private static String nombreDe(Context ctx, Uri uri) {
        String nombre = null;
        if ("content".equals(uri.getScheme())) {
            try (Cursor c = ctx.getContentResolver().query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
                if (c != null && c.moveToFirst()) nombre = c.getString(0);
            } catch (Exception ignored) {}
        }
        if (nombre == null || nombre.isEmpty()) nombre = uri.getLastPathSegment();
        if (nombre == null || nombre.isEmpty()) nombre = "libro.epub";
        return nombre;
    }
}
