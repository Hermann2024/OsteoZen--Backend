package org.gestion_patient.crypto;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

/**
 * Chiffrement applicatif des données sensibles.
 * Format actuel : préfixe "v2:" + Base64(IV 12 bytes + ciphertext GCM).
 * Ancien format CBC/IV fixe toujours déchiffrable pour rétrocompatibilité.
 */
public final class Crypto {

    private static final String GCM_PREFIX = "v2:";
    private static final int GCM_IV_LENGTH = 12;
    private static final int GCM_TAG_LENGTH = 128;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private static volatile byte[] secretKeyBytes;
    private static volatile byte[] legacyIvBytes;

    private Crypto() {
    }

    public static synchronized void init(String key, String legacyIv) {
        if (key == null || key.getBytes(StandardCharsets.UTF_8).length < 16) {
            throw new IllegalArgumentException("Clé crypto invalide (min 16 bytes)");
        }
        if (legacyIv == null || legacyIv.getBytes(StandardCharsets.UTF_8).length < 16) {
            throw new IllegalArgumentException("IV legacy invalide (min 16 bytes)");
        }
        byte[] keyBytes = key.getBytes(StandardCharsets.UTF_8);
        // AES-128 : tronquer/padder à 16 octets
        byte[] normalized = new byte[16];
        System.arraycopy(keyBytes, 0, normalized, 0, Math.min(16, keyBytes.length));
        secretKeyBytes = normalized;

        byte[] ivBytes = legacyIv.getBytes(StandardCharsets.UTF_8);
        byte[] normalizedIv = new byte[16];
        System.arraycopy(ivBytes, 0, normalizedIv, 0, Math.min(16, ivBytes.length));
        legacyIvBytes = normalizedIv;
    }

    private static void ensureInit() {
        if (secretKeyBytes == null || legacyIvBytes == null) {
            // Fallback local / tests si le bean de config n'a pas encore tourné
            init(
                    System.getenv().getOrDefault("APP_CRYPTO_KEY", "q#4puta9!am4$fcl"),
                    System.getenv().getOrDefault("APP_CRYPTO_IV", "1zp6@y#ect4?5krx")
            );
        }
    }

    /**
     * Jeton de recherche déterministe (HMAC) pour retrouver un email chiffré en GCM.
     */
    public static String searchToken(String input) throws Exception {
        if (input == null) {
            return null;
        }
        ensureInit();
        String normalized = input.trim().toLowerCase(Locale.ROOT);
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secretKeyBytes, "HmacSHA256"));
        byte[] digest = mac.doFinal(normalized.getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().formatHex(digest);
    }

    public static String cryptService(String input) throws Exception {
        if (input == null) {
            return null;
        }
        ensureInit();
        byte[] iv = new byte[GCM_IV_LENGTH];
        SECURE_RANDOM.nextBytes(iv);

        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        SecretKey key = new SecretKeySpec(secretKeyBytes, "AES");
        cipher.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(GCM_TAG_LENGTH, iv));
        byte[] cipherText = cipher.doFinal(input.getBytes(StandardCharsets.UTF_8));

        ByteBuffer buffer = ByteBuffer.allocate(iv.length + cipherText.length);
        buffer.put(iv);
        buffer.put(cipherText);
        return GCM_PREFIX + Base64.getEncoder().encodeToString(buffer.array());
    }

    public static String decryptService(String encrypted) throws Exception {
        if (encrypted == null) {
            return null;
        }
        ensureInit();
        if (encrypted.startsWith(GCM_PREFIX)) {
            return decryptGcm(encrypted.substring(GCM_PREFIX.length()));
        }
        return decryptLegacyCbc(encrypted);
    }

    private static String decryptGcm(String payload) throws Exception {
        byte[] decoded = Base64.getDecoder().decode(payload);
        ByteBuffer buffer = ByteBuffer.wrap(decoded);
        byte[] iv = new byte[GCM_IV_LENGTH];
        buffer.get(iv);
        byte[] cipherText = new byte[buffer.remaining()];
        buffer.get(cipherText);

        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        SecretKey key = new SecretKeySpec(secretKeyBytes, "AES");
        cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(GCM_TAG_LENGTH, iv));
        return new String(cipher.doFinal(cipherText), StandardCharsets.UTF_8);
    }

    private static String decryptLegacyCbc(String encrypted) throws Exception {
        Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
        SecretKeySpec secretKeySpec = new SecretKeySpec(secretKeyBytes, "AES");
        IvParameterSpec ivParameterSpec = new IvParameterSpec(legacyIvBytes);
        cipher.init(Cipher.DECRYPT_MODE, secretKeySpec, ivParameterSpec);
        byte[] decryptedBytes = cipher.doFinal(Base64.getDecoder().decode(encrypted));
        return new String(decryptedBytes, StandardCharsets.UTF_8);
    }
}
