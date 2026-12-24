package io.github.talcaldeg.fenix.lector;

import java.io.File;
import java.io.IOException;
import java.security.GeneralSecurityException;
import java.security.PublicKey;
import java.util.Arrays;

/**
 * Solo recursos de la WebView, en la carpeta privada sin respaldo de Android.
 * El lector del APK siempre está disponible. Cada APK tiene su propio espacio,
 * así una instalación nueva nunca hereda una interfaz incompatible.
 */
final class VersionesWeb {
    final String interfaz;
    final int apk;
    private final File raiz, base;
    int activa, fallida;
    volatile boolean enPrueba;

    VersionesWeb(File raiz, int apk, String interfaz) {
        this.raiz = raiz;
        this.apk = activa = apk;
        this.interfaz = interfaz;
        base = new File(raiz, apk + "-" + interfaz);
    }

    private File carpeta(int version) { return new File(base, "v" + version); }

    private int[] versiones() {
        File[] dirs = base.listFiles();
        if (dirs == null) return new int[0];
        int[] numeros = new int[dirs.length];
        int i = 0;
        for (File d : dirs) {
            if (!d.getName().startsWith("v")) continue;
            try {
                int n = Integer.parseInt(d.getName().substring(1));
                if (n > apk) numeros[i++] = n;
            } catch (NumberFormatException ignored) {}
        }
        Arrays.sort(numeros);
        return numeros;
    }

    // Solo se llama al crear la actividad. Si una prueba no llegó a mostrar
    // la biblioteca volvemos al último arranque confirmado, incluso sin red.
    File iniciar() throws IOException {
        int[] guardadas = versiones();
        for (int i = guardadas.length - 1; i >= 0 && guardadas[i] > apk; i--) {
            File dir = carpeta(guardadas[i]), www = new File(dir, "www");
            boolean completa = true;
            for (String nombre : PaqueteLector.ARCHIVOS) {
                if (new File(www, nombre).length() == 0) { completa = false; break; }
            }
            boolean confirmada = new File(dir, "lista").isFile();
            if (!completa || (!confirmada && !new File(dir, "prueba").createNewFile())) {
                fallida = Math.max(fallida, guardadas[i]);
                continue;
            }
            activa = guardadas[i];
            enPrueba = !confirmada;
            return www;
        }
        return null;
    }

    void confirmar() throws IOException {
        if (enPrueba) {
            new File(carpeta(activa), "lista").createNewFile();
            enPrueba = false;
        }
        // Se conserva la última versión sana hasta que la siguiente se abre.
        for (int n : versiones()) if (n > apk && n < activa) borrar(carpeta(n));
        File[] antiguas = raiz.listFiles();
        if (antiguas != null) for (File dir : antiguas) if (!dir.equals(base)) borrar(dir);
    }

    void preparar(byte[] datos, PublicKey clave, int version) throws IOException, GeneralSecurityException {
        if (version <= Math.max(activa, fallida)) throw new IOException("Versión descartada");
        for (int n : versiones()) if (n >= version) throw new IOException("Versión ya preparada");
        File temporal = new File(base, "descarga");
        borrar(temporal);
        File www = new File(temporal, "www");
        if (!www.mkdirs()) throw new IOException("Sin espacio para el lector");
        try {
            PaqueteLector.extraer(datos, clave, version, interfaz, www);
            // Una descarga interrumpida nunca es candidata al arranque.
            if (!temporal.renameTo(carpeta(version))) throw new IOException("No se pudo guardar el lector");
        } finally {
            borrar(temporal);
        }
    }

    private static void borrar(File archivo) {
        File[] hijos = archivo.listFiles();
        if (hijos != null) for (File hijo : hijos) borrar(hijo);
        archivo.delete();
    }
}
