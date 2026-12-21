-- Admin accounts. The password is never stored, only its BCrypt hash.
CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'ADMIN',
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- The storage id of an uploaded image (Cloudinary public_id or local file name),
-- needed to delete or replace the image later. NULL for the sample artworks.
ALTER TABLE artworks ADD COLUMN image_public_id VARCHAR(255);
