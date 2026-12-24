package io.github.talcaldeg.fenix.lector;

import java.io.ByteArrayInputStream;
import java.io.DataInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.PublicKey;
import java.security.Signature;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/** Recursos del lector web. El APK determina la clave pública, la interfaz y los archivos admisibles. */
final class PaqueteLector {
    static final int MAX_PAQUETE = 3 * 1024 * 1024;
    private static final int MAX_EXTRAIDO = 8 * 1024 * 1024;
    static final List<String> ARCHIVOS = Collections.unmodifiableList(Arrays.asList(
        "index.html", "lector.js", "epub-worker.js", "catalogo.json", "manifest.webmanifest",
        "vendor/fflate.js", "vendor/fflate-LICENSE.txt", "fuentes/OFL.txt",
        "fuentes/eb-garamond-latin-ext-wght-italic.woff2", "fuentes/eb-garamond-latin-ext-wght-normal.woff2",
        "fuentes/eb-garamond-latin-wght-italic.woff2", "fuentes/eb-garamond-latin-wght-normal.woff2"
    ));

    // Solo en un directorio temporal privado y vacío. El llamador lo descarta si algo falla.
    static void extraer(byte[] paquete, PublicKey clave, int version, String interfaz, File destino)
            throws IOException, GeneralSecurityException {
        if (paquete.length > MAX_PAQUETE || version < 1 || !interfaz.matches("[a-f0-9]{64}")) {
            throw new IOException("Paquete o versión inválidos");
        }
        // Formato de app/FirmarLector.java: longitud de la firma (2 bytes), firma y ZIP.
        // Verificar antes de interpretar siquiera el primer nombre del ZIP.
        int longitud = new DataInputStream(new ByteArrayInputStream(paquete)).readUnsignedShort();
        int inicio = 2 + longitud;
        if (longitud == 0 || inicio >= paquete.length) throw new IOException("Firma incompleta");
        Signature firma = Signature.getInstance("SHA256withRSA");
        firma.initVerify(clave);
        firma.update(("io.github.talcaldeg.fenix.lector/web/v1\n" + version + "\n" + interfaz + "\n")
                .getBytes(StandardCharsets.US_ASCII));
        firma.update(paquete, inicio, paquete.length - inicio);
        if (!firma.verify(paquete, 2, longitud)) throw new GeneralSecurityException("Firma del lector inválida");

        String[] existentes = destino.list();
        if (existentes == null || existentes.length != 0) throw new IOException("Destino no disponible");
        Set<String> faltan = new HashSet<>(ARCHIVOS);
        byte[] buffer = new byte[16384];
        int total = 0;
        try (ZipInputStream zip = new ZipInputStream(new ByteArrayInputStream(paquete, inicio, paquete.length - inicio))) {
            ZipEntry entrada;
            while ((entrada = zip.getNextEntry()) != null) {
                String nombre = entrada.getName();
                // Coincidencia exacta: rechaza rutas externas, archivos extra y duplicados.
                if (!faltan.remove(nombre)) throw new IOException("Recurso no permitido o repetido");
                File archivo = new File(destino, nombre);
                File carpeta = archivo.getParentFile();
                if (!carpeta.isDirectory() && !carpeta.mkdir()) throw new IOException("No se pudo crear la carpeta");
                int antes = total;
                try (FileOutputStream salida = new FileOutputStream(archivo)) {
                    int n;
                    while ((n = zip.read(buffer)) != -1) {
                        total += n;
                        if (total > MAX_EXTRAIDO) throw new IOException("Contenido demasiado grande");
                        salida.write(buffer, 0, n);
                    }
                }
                if (total == antes) throw new IOException("Recurso vacío");
            }
        }
        if (!faltan.isEmpty()) throw new IOException("Faltan recursos del lector");
    }
}
