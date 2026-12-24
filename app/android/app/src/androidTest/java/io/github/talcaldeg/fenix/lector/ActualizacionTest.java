package io.github.talcaldeg.fenix.lector;

import static org.junit.Assert.*;

import android.content.Context;
import android.content.res.AssetManager;
import androidx.test.core.app.ActivityScenario;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.PublicKey;
import java.security.cert.CertificateFactory;
import org.junit.Test;

/** Prueba sin red en Android 14 sobre la app de prueba, aislada de la de producción. */
public class ActualizacionTest {
    @Test public void actualizaYSeRecupera() throws Exception {
        Context ctx = InstrumentationRegistry.getInstrumentation().getTargetContext();
        assertTrue(ctx.getPackageName().endsWith(".prueba"));
        AssetManager pruebas = InstrumentationRegistry.getInstrumentation().getContext().getAssets();
        int version = Integer.parseInt(InstrumentationRegistry.getArguments().getString("version"));
        int apk = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0).versionCode;
        String interfaz;
        try (InputStream in = ctx.getAssets().open("public/interfaz.txt")) {
            interfaz = new String(in.readAllBytes(), StandardCharsets.US_ASCII).trim();
        }
        File raiz = new File(ctx.getNoBackupFilesDir(), "lector-web");
        VersionesWeb v = new VersionesWeb(raiz, apk, interfaz);
        assertNull(v.iniciar());
        try (InputStream cert = pruebas.open("lector-web.der");
             InputStream paquete = pruebas.open("lector.fenix")) {
            PublicKey clave = CertificateFactory.getInstance("X.509").generateCertificate(cert).getPublicKey();
            v.preparar(paquete.readAllBytes(), clave, version);
        }
        File base = new File(raiz, apk + "-" + interfaz);
        File dir = new File(base, "v" + version);
        try (ActivityScenario<MainActivity> app = ActivityScenario.launch(MainActivity.class)) {
            File lista = new File(dir, "lista");
            for (int i = 0; i < 180 && !lista.isFile(); i++) Thread.sleep(100);
            assertTrue("La biblioteca actualizada no confirmó el arranque", lista.isFile());
            app.onActivity(a -> {
                assertEquals(version, a.versiones.activa);
                assertEquals(new File(dir, "www").getAbsolutePath(), a.getBridge().getServerBasePath());
            });

            // Simular una interfaz que no terminó de arrancar. Debe ignorarla y volver a la sana.
            File fallo = new File(base, "v" + (version + 1));
            File web = new File(fallo, "www");
            for (String nombre : PaqueteLector.ARCHIVOS) {
                File archivo = new File(web, nombre);
                archivo.getParentFile().mkdirs();
                Files.write(archivo.toPath(), new byte[]{32});
            }
            assertTrue(new File(fallo, "prueba").createNewFile());
            app.recreate();
            app.onActivity(a -> {
                assertEquals(version, a.versiones.activa);
                assertEquals(version + 1, a.versiones.fallida);
                assertFalse(a.versiones.enPrueba);
            });
        }
    }
}
