package com.artvault.storage;

import com.artvault.config.AppProperties;
import com.artvault.exception.ImageStorageException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/** Development storage: saves images to ./uploads and serves them at /uploads/<file> (see WebConfig). */
@Component
@ConditionalOnProperty(name = "artvault.storage.provider", havingValue = "local", matchIfMissing = true)
public class LocalImageStorage implements ImageStorage {

    private final Path directory;
    private final String publicBaseUrl;

    public LocalImageStorage(AppProperties props) {
        this.directory = Path.of(props.storage().local().directory()).toAbsolutePath().normalize();
        String base = props.storage().local().publicBaseUrl();
        this.publicBaseUrl = base.endsWith("/") ? base.substring(0, base.length() - 1) : base;
    }

    @Override
    public StoredImage store(MultipartFile file) {
        String fileName = UUID.randomUUID() + ImageFiles.validate(file);
        try (InputStream in = file.getInputStream()) {
            Files.createDirectories(directory);
            Files.copy(in, directory.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new ImageStorageException("Could not save image", e);
        }
        return new StoredImage(publicBaseUrl + "/uploads/" + fileName, fileName);
    }

    @Override
    public void delete(String publicId) {
        if (publicId == null || publicId.isBlank()) {
            return;
        }
        Path target = directory.resolve(publicId).normalize();
        if (!target.startsWith(directory)) {
            return; // never delete outside the uploads folder
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException e) {
            throw new ImageStorageException("Could not delete image", e);
        }
    }
}
