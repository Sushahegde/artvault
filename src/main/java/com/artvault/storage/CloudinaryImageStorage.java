package com.artvault.storage;

import com.artvault.config.AppProperties;
import com.artvault.exception.ImageStorageException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Map;

/**
 * Production storage: uploads to Cloudinary with a signed request to its REST API.
 * Signature = SHA-1 of the sorted parameters + API secret (the secret itself is never sent).
 * Docs: https://cloudinary.com/documentation/upload_images#generating_authentication_signatures
 */
@Component
@ConditionalOnProperty(name = "artvault.storage.provider", havingValue = "cloudinary")
public class CloudinaryImageStorage implements ImageStorage {

    private static final ParameterizedTypeReference<Map<String, Object>> JSON_MAP = new ParameterizedTypeReference<>() {};

    private final AppProperties.Storage.Cloudinary config;
    private final RestClient restClient;

    public CloudinaryImageStorage(AppProperties props) {
        this.config = props.storage().cloudinary();
        if (isBlank(config.cloudName()) || isBlank(config.apiKey()) || isBlank(config.apiSecret())) {
            throw new IllegalStateException("STORAGE_PROVIDER=cloudinary needs CLOUDINARY_CLOUD_NAME, "
                    + "CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET");
        }
        this.restClient = RestClient.create("https://api.cloudinary.com/v1_1/" + config.cloudName());
    }

    @Override
    public StoredImage store(MultipartFile file) {
        ImageFiles.validate(file);
        String timestamp = String.valueOf(System.currentTimeMillis() / 1000);
        String signature = sign("folder=" + config.folder() + "&timestamp=" + timestamp);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        try {
            byte[] bytes = file.getBytes();
            String filename = file.getOriginalFilename() == null ? "upload" : file.getOriginalFilename();
            body.add("file", new ByteArrayResource(bytes) {
                @Override
                public String getFilename() {
                    return filename;
                }
            });
        } catch (IOException e) {
            throw new ImageStorageException("Could not read uploaded image", e);
        }
        body.add("folder", config.folder());
        body.add("timestamp", timestamp);
        body.add("api_key", config.apiKey());
        body.add("signature", signature);

        Map<String, Object> response = post("/image/upload", body, MediaType.MULTIPART_FORM_DATA);
        Object url = response.get("secure_url");
        Object publicId = response.get("public_id");
        if (url == null || publicId == null) {
            throw new ImageStorageException("Unexpected response from Cloudinary");
        }
        return new StoredImage(url.toString(), publicId.toString());
    }

    @Override
    public void delete(String publicId) {
        if (isBlank(publicId)) {
            return;
        }
        String timestamp = String.valueOf(System.currentTimeMillis() / 1000);
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("public_id", publicId);
        body.add("timestamp", timestamp);
        body.add("api_key", config.apiKey());
        body.add("signature", sign("public_id=" + publicId + "&timestamp=" + timestamp));
        post("/image/destroy", body, MediaType.MULTIPART_FORM_DATA);
    }

    private Map<String, Object> post(String path, MultiValueMap<String, Object> body, MediaType type) {
        try {
            Map<String, Object> response = restClient.post().uri(path).contentType(type).body(body)
                    .retrieve().body(JSON_MAP);
            if (response == null) {
                throw new ImageStorageException("Empty response from Cloudinary");
            }
            return response;
        } catch (RestClientException e) {
            throw new ImageStorageException("Cloudinary request failed: " + e.getMessage(), e);
        }
    }

    private String sign(String paramsToSign) {
        try {
            MessageDigest sha1 = MessageDigest.getInstance("SHA-1");
            byte[] digest = sha1.digest((paramsToSign + config.apiSecret()).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}
