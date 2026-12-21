CREATE TABLE artworks (
    id          BIGSERIAL PRIMARY KEY,
    title       VARCHAR(150) NOT NULL,
    description TEXT,
    medium      VARCHAR(50),
    image_url   VARCHAR(500) NOT NULL,
    featured    BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE tags (
    id   BIGSERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- Join table for the many-to-many relationship
CREATE TABLE artwork_tags (
    artwork_id BIGINT NOT NULL REFERENCES artworks (id) ON DELETE CASCADE,
    tag_id     BIGINT NOT NULL REFERENCES tags (id) ON DELETE CASCADE,
    PRIMARY KEY (artwork_id, tag_id)
);

CREATE INDEX idx_artworks_created_at ON artworks (created_at DESC);
