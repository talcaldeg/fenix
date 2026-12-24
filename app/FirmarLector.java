// Desde la raíz, después de npm run preparar: java app/FirmarLector.java (JDK 21).
// El APK y este ZIP contienen los mismos recursos web, salvo la huella local de compatibilidad.
import java.io.ByteArrayOutputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.Signature;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

class FirmarLector {
    public static void main(String[] args) throws Exception {
        Path raiz = Path.of("app/www");
        String interfaz = Files.readString(raiz.resolve("interfaz.txt")).trim();
        int version = Integer.parseInt(System.getenv("VERSION_APK"));
        if (version < 1 || !interfaz.matches("[a-f0-9]{64}")) throw new IllegalArgumentException("Versión o interfaz inválida");

        ByteArrayOutputStream contenido = new ByteArrayOutputStream();
        try (var rutas = Files.walk(raiz); var zip = new ZipOutputStream(contenido)) {
            for (Path ruta : rutas.filter(Files::isRegularFile).sorted().toList()) {
                String nombre = raiz.relativize(ruta).toString().replace(File.separatorChar, '/');
                if (nombre.equals("interfaz.txt")) continue;
                zip.putNextEntry(new ZipEntry(nombre));
                Files.copy(ruta, zip);
                zip.closeEntry();
            }
        }

        char[] clave = System.getenv("LLAVE_APK_CLAVE").toCharArray();
        KeyStore almacen = KeyStore.getInstance("PKCS12");
        try (InputStream entrada = Files.newInputStream(Path.of(System.getenv("LLAVE_APK_ARCHIVO")))) {
            almacen.load(entrada, clave);
        }
        // El contexto separa esta firma de cualquier otro uso de la llave del APK.
        // PaqueteLector reconstruye la cabecera con datos locales y la versión solicitada.
        Signature firmante = Signature.getInstance("SHA256withRSA");
        firmante.initSign((PrivateKey) almacen.getKey("lector", clave));
        firmante.update(("io.github.talcaldeg.fenix.lector/web/v1\n" + version + "\n" + interfaz + "\n")
                .getBytes(StandardCharsets.US_ASCII));
        byte[] zip = contenido.toByteArray();
        firmante.update(zip);
        byte[] firma = firmante.sign();
        Path destino = Path.of("lector-web-" + interfaz + ".fenix");
        try (var salida = new DataOutputStream(Files.newOutputStream(destino))) {
            salida.writeShort(firma.length);
            salida.write(firma);
            salida.write(zip);
        }
        // Solo el certificado público para la prueba de integración de CI.
        Files.write(Path.of("lector-web.der"), almacen.getCertificate("lector").getEncoded());
        System.out.println("Lector web 1." + version + " firmado, " + Files.size(destino) + " bytes");
    }
}
