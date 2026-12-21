package com.artvault.storage;

import org.springframework.web.multipart.MultipartFile;

/**
 * Abstraction over where images live. The rest of the app doesn't care whether it's
 * the local disk (dev) or Cloudinary (production): swap with STORAGE_PROVIDER.
 */
public interface ImageStorage {

    StoredImage store(MultipartFile file);

    /** Deletes an image. Does nothing if publicId is null (e.g. sample artworks). */
    void delete(String publicId);
}
