package io.github.talcaldeg.fenix.lector;

import static org.junit.Assert.*;
import static org.junit.Assume.assumeTrue;

import java.io.ByteArrayOutputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.GeneralSecurityException;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.PublicKey;
import java.security.Signature;
import java.security.cert.CertificateFactory;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import org.junit.BeforeClass;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;

public class PaqueteLectorTest {
    private static final String INTERFAZ = "a".repeat(64);
    private static KeyPair llaves;
    @Rule public TemporaryFolder temp = new TemporaryFolder();

    @BeforeClass public static void crearLlaves() throws Exception {
        KeyPairGenerator generador = KeyPairGenerator.getInstance("RSA");
        generador.initialize(2048);
        llaves = generador.generateKeyPair();
    }

    // Simula una publicación firmada con una llave efímera. Permite sustituir la primera entrada.
    private byte[] paquete(String primera, int cantidad) throws Exception {
        ByteArrayOutputStream contenido = new ByteArrayOutputStream();
        try (ZipOutputStream zip = new ZipOutputStream(contenido)) {
            if (primera != null) {
                zip.putNextEntry(new ZipEntry(primera));
                zip.write(new byte[cantidad]);
            }
            for (String nombre : PaqueteLector.ARCHIVOS.subList(1, PaqueteLector.ARCHIVOS.size())) {
                zip.putNextEntry(new ZipEntry(nombre));
                zip.write(nombre.getBytes(StandardCharsets.UTF_8));
            }
        }
        Signature firmante = Signature.getInstance("SHA256withRSA");
        firmante.initSign(llaves.getPrivate());
        firmante.update(("io.github.talcaldeg.fenix.lector/web/v1\n23\n" + INTERFAZ + "\n")
                .getBytes(StandardCharsets.US_ASCII));
        firmante.update(contenido.toByteArray());
        byte[] firma = firmante.sign();
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (DataOutputStream salida = new DataOutputStream(bytes)) {
            salida.writeShort(firma.length);
            salida.write(firma);
            contenido.writeTo(salida);
        }
        return bytes.toByteArray();
    }

    @Test public void extraeTodosLosArchivos() throws Exception {
        File destino = temp.newFolder();
        PaqueteLector.extraer(paquete("index.html", 15), llaves.getPublic(), 23, INTERFAZ, destino);
        for (String nombre : PaqueteLector.ARCHIVOS) assertTrue(nombre, new File(destino, nombre).isFile());
        assertEquals("vendor/fflate.js", new String(Files.readAllBytes(destino.toPath().resolve("vendor/fflate.js")), StandardCharsets.UTF_8));
    }

    @Test public void autenticaAntesDeEscribir() throws Exception {
        File destino = temp.newFolder();
        byte[] paquete = paquete("index.html", 15);
        assertThrows(GeneralSecurityException.class, () -> PaqueteLector.extraer(paquete, llaves.getPublic(), 24, INTERFAZ, destino));
        assertThrows(GeneralSecurityException.class, () -> PaqueteLector.extraer(paquete, llaves.getPublic(), 23, "b".repeat(64), destino));
        paquete[paquete.length - 1] ^= 1;
        assertThrows(GeneralSecurityException.class, () -> PaqueteLector.extraer(paquete, llaves.getPublic(), 23, INTERFAZ, destino));
        assertEquals(0, destino.list().length);
    }

    @Test public void conservaLaActivaHastaElSiguienteArranque() throws Exception {
        File raiz = temp.newFolder();
        VersionesWeb original = new VersionesWeb(raiz, 21, INTERFAZ);
        assertNull(original.iniciar());
        original.preparar(paquete("index.html", 15), llaves.getPublic(), 23);
        assertEquals(21, original.activa);
        VersionesWeb siguiente = new VersionesWeb(raiz, 21, INTERFAZ);
        File web = siguiente.iniciar();
        assertNotNull(web);
        assertTrue(siguiente.enPrueba);
        siguiente.confirmar();
        assertEquals(web, new VersionesWeb(raiz, 21, INTERFAZ).iniciar());
        assertNull(new VersionesWeb(raiz, 21, "b".repeat(64)).iniciar());
        assertNull(new VersionesWeb(raiz, 24, INTERFAZ).iniciar());
    }

    @Test public void noArrancaConFirmaInvalidaNiRepiteUnFallo() throws Exception {
        File raiz = temp.newFolder();
        VersionesWeb v = new VersionesWeb(raiz, 21, INTERFAZ);
        byte[] paquete = paquete("index.html", 15);
        assertThrows(GeneralSecurityException.class, () -> v.preparar(paquete, llaves.getPublic(), 22));
        assertNull(v.iniciar());
        v.preparar(paquete, llaves.getPublic(), 23);
        assertNotNull(v.iniciar());
        // Se cerró antes de confirmar la biblioteca.
        VersionesWeb vuelta = new VersionesWeb(raiz, 21, INTERFAZ);
        assertNull(vuelta.iniciar());
        assertEquals(21, vuelta.activa);
        assertEquals(23, vuelta.fallida);
        assertThrows(IOException.class, () -> vuelta.preparar(paquete, llaves.getPublic(), 23));
    }

    private void rechazar(byte[] datos) {
        assertThrows(IOException.class, () -> PaqueteLector.extraer(datos, llaves.getPublic(), 23, INTERFAZ, temp.newFolder()));
    }

    @Test public void rechazaContenidosIncompletosOExcesivos() throws Exception {
        rechazar(new byte[] { 1, 0, 0 });
        rechazar(new byte[PaqueteLector.MAX_PAQUETE + 1]);
        rechazar(paquete(null, 0));
        rechazar(paquete("index.html", 0));
        rechazar(paquete("index.html", 8 * 1024 * 1024));
        rechazar(paquete("../fuera", 1));
        assertFalse(new File(temp.getRoot(), "fuera").exists());
    }

    @Test public void verificaPublicacionRealSinLaLlavePrivada() throws Exception {
        assumeTrue(System.getenv("VERSION_WEB") != null);
        // Gradle ejecuta el test en el módulo app/android/app.
        Path raiz = Path.of("../../..").toAbsolutePath().normalize();
        Path www = raiz.resolve("app/www");
        String interfaz = new String(Files.readAllBytes(www.resolve("interfaz.txt")), StandardCharsets.US_ASCII).trim();
        int version = Integer.parseInt(System.getenv("VERSION_WEB"));
        PublicKey publica;
        try (InputStream certificado = Files.newInputStream(raiz.resolve("lector-web.der"))) {
            publica = CertificateFactory.getInstance("X.509").generateCertificate(certificado).getPublicKey();
        }
        byte[] datos = Files.readAllBytes(raiz.resolve("lector-web-" + interfaz + ".fenix"));
        File destino = temp.newFolder();
        PaqueteLector.extraer(datos, publica, version, interfaz, destino);
        for (String nombre : PaqueteLector.ARCHIVOS) {
            assertArrayEquals(nombre, Files.readAllBytes(www.resolve(nombre)), Files.readAllBytes(destino.toPath().resolve(nombre)));
        }
    }
}
