-- ============================================================================
-- Lotus Capital — External PostgreSQL Schema (001_initial_schema.sql)
-- Target: PostgreSQL 16+
-- Timezone: UTC storage (TIMESTAMPTZ), IST (Asia/Kolkata) session alignment
-- ============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Custom Enum Types
-- ----------------------------------------------------------------------------
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('editor', 'admin', 'super_admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE enquiry_status AS ENUM ('new', 'contacted', 'in_progress', 'resolved');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE delete_reason_type AS ENUM ('duplicate', 'spam', 'other');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE stat_tier AS ENUM ('A', 'B', 'C');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE content_type_enum AS ENUM ('page', 'faq', 'insight', 'team');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE content_status AS ENUM ('draft', 'published', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE partner_category AS ENUM ('amc', 'general_insurance', 'life_insurance', 'award', 'broker');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------------------
-- Helper Trigger: Auto-update updated_at
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ----------------------------------------------------------------------------
-- 1. Users & Authentication
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) NOT NULL UNIQUE,
    full_name       VARCHAR(150) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    role            user_role NOT NULL DEFAULT 'editor',
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash      VARCHAR(255) NOT NULL UNIQUE,
    expires_at      TIMESTAMPTZ NOT NULL,
    revoked_at      TIMESTAMPTZ,
    ip_address      INET,
    user_agent      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash      VARCHAR(255) NOT NULL UNIQUE,
    expires_at      TIMESTAMPTZ NOT NULL,
    used_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);

-- ----------------------------------------------------------------------------
-- 2. Advisory Services
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS services (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug            VARCHAR(100) NOT NULL UNIQUE,
    name            VARCHAR(150) NOT NULL,
    description     TEXT NOT NULL DEFAULT '',
    icon_name       VARCHAR(80) NOT NULL DEFAULT 'briefcase',
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    feature_flag    VARCHAR(80), -- e.g. SHOW_REAL_ESTATE
    sort_order      INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_services_updated_at
    BEFORE UPDATE ON services
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Enquiries & Leads (Zero-Record Architecture + Soft Delete + Demo Gating)
--    Compliance: Never store PAN, Aadhaar, bank details, OTPs, or card info.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enquiries (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_code           VARCHAR(32) NOT NULL UNIQUE,
    full_name                VARCHAR(150) NOT NULL,
    mobile                   VARCHAR(10) NOT NULL CHECK (mobile ~ '^[0-9]{10}$'),
    email                    VARCHAR(255),
    status                   enquiry_status NOT NULL DEFAULT 'new',
    source_channel           VARCHAR(60) NOT NULL DEFAULT 'website_form',
    preferred_contact_method VARCHAR(40) NOT NULL DEFAULT 'phone',
    notes                    TEXT NOT NULL DEFAULT '',
    consent_given            BOOLEAN NOT NULL DEFAULT TRUE,
    consent_at               TIMESTAMPTZ,
    assignee_id              UUID REFERENCES users(id) ON DELETE SET NULL,
    created_via              VARCHAR(40) NOT NULL DEFAULT 'public_web', -- public_web | admin_manual | demo_seed
    is_demo                  BOOLEAN NOT NULL DEFAULT FALSE,
    is_deleted               BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at               TIMESTAMPTZ,
    deleted_by               UUID REFERENCES users(id) ON DELETE SET NULL,
    delete_reason            delete_reason_type,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_mobile_active
    ON enquiries(mobile) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_enquiries_status_active
    ON enquiries(status, created_at DESC) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_enquiries_assignee_active
    ON enquiries(assignee_id) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_enquiries_is_demo
    ON enquiries(is_demo) WHERE is_demo = TRUE;
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at
    ON enquiries(created_at DESC);

CREATE TRIGGER trg_enquiries_updated_at
    BEFORE UPDATE ON enquiries
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS enquiry_services (
    enquiry_id  UUID NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
    service_id  UUID NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
    PRIMARY KEY (enquiry_id, service_id)
);

-- ----------------------------------------------------------------------------
-- 4. Follow-ups Queue
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS followups (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    enquiry_id  UUID NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
    assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
    due_at      TIMESTAMPTZ NOT NULL,
    done_at     TIMESTAMPTZ,
    notes       TEXT NOT NULL DEFAULT '',
    outcome     VARCHAR(100),
    is_demo     BOOLEAN NOT NULL DEFAULT FALSE,
    created_by  UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Explicitly required composite indexes from platform spec
CREATE INDEX IF NOT EXISTS idx_followups_due_done
    ON followups(due_at, done_at);
CREATE INDEX IF NOT EXISTS idx_followups_assignee_due
    ON followups(assignee_id, due_at);

CREATE TRIGGER trg_followups_updated_at
    BEFORE UPDATE ON followups
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Statistics & Regulatory Tier Gating (Tier A / B / C)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS statistics (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key                VARCHAR(80) NOT NULL UNIQUE,
    label              VARCHAR(150) NOT NULL,
    value_display      VARCHAR(60) NOT NULL,
    numeric_value      BIGINT,
    tier               stat_tier NOT NULL DEFAULT 'C',
    is_approved        BOOLEAN NOT NULL DEFAULT FALSE,
    as_of_label        VARCHAR(120) NOT NULL DEFAULT 'Figures as of October 2026',
    verification_notes TEXT NOT NULL DEFAULT '',
    approved_by        UUID REFERENCES users(id) ON DELETE SET NULL,
    approved_at        TIMESTAMPTZ,
    sort_order         INTEGER NOT NULL DEFAULT 0,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_statistics_public
    ON statistics(tier, is_approved, sort_order);

CREATE TRIGGER trg_statistics_updated_at
    BEFORE UPDATE ON statistics
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. Media Library (5 MB limit + strict MIME whitelist)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS media_assets (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filename          VARCHAR(255) NOT NULL UNIQUE,
    original_filename VARCHAR(255) NOT NULL,
    mime_type         VARCHAR(100) NOT NULL CHECK (
        mime_type IN ('image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf')
    ),
    size_bytes        BIGINT NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 5242880),
    storage_path      VARCHAR(500) NOT NULL,
    alt_text          VARCHAR(255) NOT NULL DEFAULT '',
    uploaded_by       UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 7. CMS Content (Pages, FAQs, Insights, Team) + 24h Preview Tokens
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cms_contents (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_type    content_type_enum NOT NULL,
    slug            VARCHAR(180) NOT NULL UNIQUE,
    title           VARCHAR(255) NOT NULL,
    category        VARCHAR(100), -- e.g., Mutual Funds, Insurance, Equity, General
    body_json       JSONB NOT NULL DEFAULT '{}'::jsonb,
    status          content_status NOT NULL DEFAULT 'draft',
    seo_title       VARCHAR(180),
    seo_description VARCHAR(320),
    og_image_url    VARCHAR(500),
    canonical_url   VARCHAR(500),
    author_id       UUID REFERENCES users(id) ON DELETE SET NULL,
    published_at    TIMESTAMPTZ,
    is_deleted      BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cms_contents_type_status
    ON cms_contents(content_type, status) WHERE is_deleted = FALSE;

CREATE TRIGGER trg_cms_contents_updated_at
    BEFORE UPDATE ON cms_contents
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS content_preview_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_id  UUID NOT NULL REFERENCES cms_contents(id) ON DELETE CASCADE,
    token       VARCHAR(128) NOT NULL UNIQUE,
    expires_at  TIMESTAMPTZ NOT NULL,
    created_by  UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_preview_tokens_expires ON content_preview_tokens(expires_at);

-- ----------------------------------------------------------------------------
-- 8. Partners, Awards & Testimonials (Written-Consent Gate)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS partners (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name          VARCHAR(180) NOT NULL,
    category      partner_category NOT NULL,
    logo_media_id UUID REFERENCES media_assets(id) ON DELETE SET NULL,
    description   TEXT NOT NULL DEFAULT '',
    website_url   VARCHAR(500),
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order    INTEGER NOT NULL DEFAULT 0,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_partners_updated_at
    BEFORE UPDATE ON partners
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS testimonials (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_name               VARCHAR(150) NOT NULL,
    location_or_role          VARCHAR(150) NOT NULL DEFAULT '',
    quote                     TEXT NOT NULL,
    rating                    SMALLINT CHECK (rating BETWEEN 1 AND 5),
    written_consent_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    consent_reference         VARCHAR(150),
    is_published              BOOLEAN NOT NULL DEFAULT FALSE,
    approved_by               UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_testimonial_consent_gate CHECK (
        NOT is_published OR written_consent_confirmed = TRUE
    )
);

CREATE TRIGGER trg_testimonials_updated_at
    BEFORE UPDATE ON testimonials
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. Immutable Compliance Audit Log
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id    UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_email VARCHAR(255),
    action      VARCHAR(100) NOT NULL,
    entity_type VARCHAR(80) NOT NULL,
    entity_id   VARCHAR(120),
    ip_address  INET,
    user_agent  TEXT,
    diff_json   JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id);

CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'audit_logs is immutable: % is not permitted', TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_logs_immutable
    BEFORE UPDATE OR DELETE ON audit_logs
    FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();

COMMIT;

