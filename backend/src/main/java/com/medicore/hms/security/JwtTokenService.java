package com.medicore.hms.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.medicore.hms.entity.HospitalAccount;

@Service
public class JwtTokenService {

    private static final String HMAC_ALGORITHM = "HmacSHA256";

    private final ObjectMapper objectMapper;
    private final byte[] secretBytes;
    private final long expirationMillis;

    public JwtTokenService(
            ObjectMapper objectMapper,
            @Value("${app.security.jwt-secret:change-this-secret-in-env}") String secret,
            @Value("${app.security.jwt-expiration-ms:86400000}") long expirationMillis) {
        this.objectMapper = objectMapper;
        this.secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationMillis = expirationMillis;
    }

    public String generateToken(HospitalAccount account) {
        try {
            long now = Instant.now().toEpochMilli();
            long expiresAt = now + expirationMillis;

            Map<String, Object> header = new LinkedHashMap<>();
            header.put("alg", "HS256");
            header.put("typ", "JWT");

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("sub", safe(account.phone));
            payload.put("accountKey", safe(account.phone));
            payload.put("hospitalName", safe(account.hospitalName));
            payload.put("email", safe(account.email));
            payload.put("iat", now);
            payload.put("exp", expiresAt);

            String encodedHeader = encodeJson(header);
            String encodedPayload = encodeJson(payload);
            String signature = sign(encodedHeader + "." + encodedPayload);

            return encodedHeader + "." + encodedPayload + "." + signature;
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to generate authentication token.", ex);
        }
    }

    public TokenDetails validateToken(String token) {
        try {
            if (token == null || token.trim().isEmpty()) {
                return null;
            }

            String[] parts = token.trim().split("\\.");
            if (parts.length != 3) {
                return null;
            }

            String headerJson = decodeJson(parts[0]);
            Map<?, ?> header = objectMapper.readValue(headerJson, Map.class);
            Object alg = header.get("alg");
            if (!"HS256".equals(alg)) {
                return null;
            }

            String expectedSignature = sign(parts[0] + "." + parts[1]);
            if (!MessageDigest.isEqual(
                    expectedSignature.getBytes(StandardCharsets.UTF_8),
                    parts[2].getBytes(StandardCharsets.UTF_8))) {
                return null;
            }

            String payloadJson = decodeJson(parts[1]);
            Map<?, ?> payload = objectMapper.readValue(payloadJson, Map.class);
            long expiresAt = toLong(payload.get("exp"));
            if (expiresAt <= Instant.now().toEpochMilli()) {
                return null;
            }

            String accountKey = safe(payload.get("accountKey"));
            if (accountKey.isEmpty()) {
                accountKey = safe(payload.get("sub"));
            }

            if (accountKey.isEmpty()) {
                return null;
            }

            String hospitalName = safe(payload.get("hospitalName"));
            String email = safe(payload.get("email"));

            return new TokenDetails(accountKey, hospitalName, email, expiresAt);
        } catch (Exception ex) {
            return null;
        }
    }

    private String encodeJson(Map<String, Object> data) throws Exception {
        return Base64.getUrlEncoder().withoutPadding()
                .encodeToString(objectMapper.writeValueAsBytes(data));
    }

    private String decodeJson(String encoded) {
        byte[] bytes = Base64.getUrlDecoder().decode(encoded);
        return new String(bytes, StandardCharsets.UTF_8);
    }

    private String sign(String input) throws Exception {
        Mac mac = Mac.getInstance(HMAC_ALGORITHM);
        mac.init(new SecretKeySpec(secretBytes, HMAC_ALGORITHM));
        byte[] signature = mac.doFinal(input.getBytes(StandardCharsets.UTF_8));
        return Base64.getUrlEncoder().withoutPadding().encodeToString(signature);
    }

    private long toLong(Object value) {
        if (value instanceof Number number) {
            return number.longValue();
        }

        if (value instanceof String string && !string.isBlank()) {
            return Long.parseLong(string.trim());
        }

        return 0L;
    }

    private String safe(Object value) {
        return value == null ? "" : String.valueOf(value).trim();
    }

    public record TokenDetails(String accountKey, String hospitalName, String email, long expiresAt) {}
}
