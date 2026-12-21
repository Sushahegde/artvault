CREATE TABLE commissions (
    id              BIGSERIAL PRIMARY KEY,
    tracking_code   VARCHAR(12)  NOT NULL UNIQUE,
    client_name     VARCHAR(100) NOT NULL,
    client_email    VARCHAR(255) NOT NULL,
    commission_type VARCHAR(50)  NOT NULL,
    description     TEXT         NOT NULL,
    budget          INTEGER,
    deadline        DATE,
    reference_url   VARCHAR(500),
    status          VARCHAR(20)  NOT NULL DEFAULT 'REQUESTED'
        CHECK (status IN ('REQUESTED', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'DELIVERED', 'DECLINED')),
    quoted_price    INTEGER,
    artist_note     TEXT,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_commissions_status ON commissions (status);
CREATE INDEX idx_commissions_created_at ON commissions (created_at DESC);
