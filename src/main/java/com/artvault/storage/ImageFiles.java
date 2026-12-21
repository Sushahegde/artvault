package com.artvault.storage;

import com.artvault.exception.BadRequestException;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

/** Validates uploads: only real image types, nothing empty. */
public final class ImageFiles {

    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp",
            "image/gif", ".gif");

    private ImageFiles() {
    }

    /** Throws 400 if the file is missing or not a supported image; returns its file extension. */
    public static String validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("An image file is required");
        }
        String extension = EXTENSIONS.get(file.getContentType());
        if (extension == null) {
            throw new BadRequestException("Unsupported image type " + file.getContentType()
                    + ". Use JPEG, PNG, WEBP or GIF.");
        }
        return extension;
    }
}
