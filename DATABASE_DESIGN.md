# Lotus Capital — External PostgreSQL Database Design

This document describes the external PostgreSQL 16 database architecture for **Lotus Capital: Web Platform and Admin Console**.

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    users ||--o{ refresh_tokens : "has"
    users ||--o{ password_reset_tokens : "requests"
    users ||--o{ enquiries : "assigned_to"
    users ||--o{ enquiries : "deleted_by"
    users ||--o{ followups : "assigned_to"
    users ||--o{ cms_contents : "authors"
    users ||--o{ media_assets : "uploads"
    users ||--o{ audit_logs : "performs"

    enquiries ||--o{ enquiry_services : "requests"
    services ||--o{ enquiry_services : "included_in"
    enquiries ||--o{ followups : "tracks"

    cms_contents ||--o{ content_preview_tokens : "previews"
    media_assets ||--o{ partners : "logo"

    users {
        uuid id PK
        varchar email UK
        varchar full_name
        varchar password_hash
        user_role role
        boolean is_active
        timestamptz last_login_at
        timestamptz created_at
        timestamptz updated_at
    }

    enquiries {
        uuid id PK
        varchar reference_code UK
        varchar full_name
        varchar mobile
        varchar email
        enquiry_status status
        varchar source_channel
        varchar preferred_contact_method
        text notes
        boolean consent_given
        timestamptz consent_at
        uuid assignee_id FK
        varchar created_via
        boolean is_demo
        boolean is_deleted
        timestamptz deleted_at
        uuid deleted_by FK
        delete_reason_type delete_reason
        timestamptz created_at
        timestamptz updated_at
    }

    services {
        uuid id PK
        varchar slug UK
        varchar name
        text description
        varchar icon_name
        boolean is_active
        varchar feature_flag
        int sort_order
    }

    enquiry_services {
        uuid enquiry_id PK,FK
        uuid service_id PK,FK
    }

    followups {
        uuid id PK
        uuid enquiry_id FK
        uuid assignee_id FK
        timestamptz due_at
        timestamptz done_at
        text notes
        varchar outcome
        boolean is_demo
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    statistics {
        uuid id PK
        varchar key UK
        varchar label
        varchar value_display
        bigint numeric_value
        stat_tier tier
        boolean is_approved
        varchar as_of_label
        text verification_notes
        uuid approved_by FK
        timestamptz approved_at
    }

    cms_contents {
        uuid id PK
        content_type_enum content_type
        varchar slug UK
        varchar title
        varchar category
        jsonb body_json
        content_status status
        varchar seo_title
        varchar seo_description
        varchar og_image_url
        varchar canonical_url
        uuid author_id FK
        timestamptz published_at
        boolean is_deleted
    }

    content_preview_tokens {
        uuid id PK
        uuid content_id FK
        varchar token UK
        timestamptz expires_at
        uuid created_by FK
    }

    media_assets {
        uuid id PK
        varchar filename UK
        varchar original_filename
        varchar mime_type
        bigint size_bytes
        varchar storage_path
        varchar alt_text
        uuid uploaded_by FK
    }

    partners {
        uuid id PK
        varchar name
        partner_category category
        uuid logo_media_id FK
        text description
        varchar website_url
        boolean is_active
        int sort_order
    }

    testimonials {
        uuid id PK
        varchar client_name
        varchar location_or_role
        text quote
        smallint rating
        boolean written_consent_confirmed
        varchar consent_reference
        boolean is_published
        uuid approved_by FK
    }

    audit_logs {
        uuid id PK
        uuid actor_id FK
        varchar actor_email
        varchar action
        varchar entity_type
        varchar entity_id
        inet ip_address
        text user_agent
        jsonb diff_json
        timestamptz created_at
    }
```

## 2. Key Design Decisions

### Timezone & Analytics Alignment (IST / `UTC+05:30`)
- All timestamps are stored as `TIMESTAMPTZ` (UTC internally in PostgreSQL).
- The Docker PostgreSQL instance sets `TZ=Asia/Kolkata` and `PGTZ=Asia/Kolkata` so `AT TIME ZONE 'Asia/Kolkata'` and date-bucketing queries in `DashboardAnalyticsService` align with IST (`30d`, `90d`, `12m` series).

### Zero-Record & Demo Gating
- Fresh installs contain **0 enquiries, 0 follow-ups, and 0 audit logs**.
- `enquiries` and `followups` include `is_demo BOOLEAN NOT NULL DEFAULT FALSE`.
- `enquiries.created_via` tracks `'public_web'`, `'admin_manual'`, or `'demo_seed'` so `purge_demo_data` can cleanly remove only demo rows while preserving real leads.

### Duplicate Mobile Detection & Soft Delete
- `enquiries.mobile` is validated as a 10-digit string (`^[6-9][0-9]{9}$` or 10 digits) and indexed (`idx_enquiries_mobile_active`) on non-deleted rows for fast `< 400ms` debounced lookups via `/admin/enquiries/check-mobile`.
- Soft-deleted leads (`is_deleted = TRUE`) stay in Trash with `deleted_at`, `deleted_by`, and `delete_reason` (`duplicate`, `spam`, `other`) until restored or permanently purged.

### Follow-ups Queue Indexing
- `followups` carries the two composite indexes specified by the platform:
  - `(due_at, done_at)` for Due Today / Overdue / Upcoming / Completed tabs and sidebar badge counts.
  - `(assignee_id, due_at)` for staff-scoped queues.

### Compliance & Immutability
- **Statistics Gating**: `statistics.tier` (`A`, `B`, `C`) + `is_approved`. Public `/statistics` queries must filter `tier IN ('A', 'B') AND is_approved = TRUE`. Tier C is never exposed publicly.
- **Testimonials Consent Gate**: `testimonials` enforces `CHECK (NOT is_published OR written_consent_confirmed = TRUE)` at the database level so a testimonial cannot be published without written consent.
- **Media Validation**: `media_assets` enforces MIME whitelist (`image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`, `application/pdf`) and `size_bytes <= 5242880` (5 MB).
- **Immutable Audit Logs**: `audit_logs` has a PostgreSQL trigger (`prevent_audit_log_mutation`) that raises an exception on any `UPDATE` or `DELETE` attempt.
- **No Sensitive Financial Data**: No columns exist for PAN, Aadhaar, bank account numbers, OTPs, or card details.

