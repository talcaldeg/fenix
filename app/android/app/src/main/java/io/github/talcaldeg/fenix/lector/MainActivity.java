package io.github.talcaldeg.fenix.lector;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.KeyEvent;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.ServerPath;
import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {
    VersionesWeb versiones;
    private final Handler reloj = new Handler(Looper.getMainLooper());
    private final Runnable recuperar = () -> {
        if (versiones != null && versiones.enPrueba && !isFinishing()) recreate();
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(LectorFenix.class);
        super.onCreate(savedInstanceState);
    }

    @Override
    protected void load() {
        // La URL local no cambia. La nueva interfaz ve la misma biblioteca de IndexedDB.
        try (BufferedReader entrada = new BufferedReader(new InputStreamReader(
                getAssets().open("public/interfaz.txt"), StandardCharsets.US_ASCII))) {
            String interfaz = entrada.readLine();
            if (interfaz == null || !interfaz.matches("[0-9a-f]{64}")) throw new IllegalStateException();
            int apk = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
            versiones = new VersionesWeb(new File(getNoBackupFilesDir(), "lector-web"), apk, interfaz);
            File www = versiones.iniciar();
            if (www != null) {
                bridgeBuilder.setServerPath(new ServerPath(ServerPath.PathType.BASE_PATH, www.getAbsolutePath()));
            }
        } catch (Exception e) {
            versiones = null;
            Log.w("LECTOR", "Se usará la copia incluida en el APK", e);
        }
        super.load();
    }

    @Override
    public void onResume() {
        super.onResume();
        // Si el JS nuevo ni siquiera inicia, no dejar la pantalla en blanco.
        if (versiones != null && versiones.enPrueba) reloj.postDelayed(recuperar, 20000);
    }

    @Override
    public void onPause() {
        reloj.removeCallbacks(recuperar);
        super.onPause();
    }

    // BridgeActivity.load() también pasa por aquí con el intent con que se abrió la app.
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        LectorFenix.recibir(getApplicationContext(), bridge, intent);
    }

    // Con un libro abierto, volumen abajo pasa a la página siguiente y volumen arriba a la anterior.
    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        if (LectorFenix.volumen && (k == KeyEvent.KEYCODE_VOLUME_DOWN || k == KeyEvent.KEYCODE_VOLUME_UP)) {
            if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0 && bridge != null) {
                bridge.triggerWindowJSEvent("lectorVolumen", "{\"paso\":" + (k == KeyEvent.KEYCODE_VOLUME_DOWN ? 1 : -1) + "}");
            }
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    // Al volver de otra app, Android muestra las barras: si se estaba leyendo a pantalla completa, se vuelven a esconder.
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && LectorFenix.completa) LectorFenix.aplicarPantalla(this);
    }
}
