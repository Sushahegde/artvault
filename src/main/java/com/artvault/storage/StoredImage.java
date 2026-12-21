package com.artvault.storage;

/** Where an uploaded image ended up: its public URL and the id needed to delete it. */
public record StoredImage(String url, String publicId) {}
