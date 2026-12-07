-- ============================================================================
-- Lotus Capital — Reference Seed Data (002_seed_reference_data.sql)
-- Zero-Record Architecture:
--   * 0 enquiries
--   * 0 follow-ups
--   * 0 audit_logs
--   * Only static advisory services & Tier A approved baseline statistics
-- Note: The bootstrap super_admin (admin@lotuscapital.in) is created
--       idempotently by the FastAPI app on first startup with Argon2/Bcrypt.
-- ============================================================================

BEGIN;

-- Advisory Services
INSERT INTO services (slug, name, description, icon_name, is_active, feature_flag, sort_order)
VALUES
    ('mutual-funds', 'Mutual Funds', 'Goal-based SIPs, lump-sum investments, and portfolio reviews under AMFI ARN-160174.', 'trending-up', TRUE, NULL, 1),
    ('equity-derivatives', 'Equity & Derivatives', 'Direct equity & derivatives execution as Authorised Person of Religare Broking Limited.', 'candlestick-chart', TRUE, NULL, 2),
    ('general-health-insurance', 'General & Health Insurance', 'Comprehensive health, motor, and commercial protection plans.', 'shield-plus', TRUE, NULL, 3),
    ('life-insurance', 'Life Insurance', 'Term protection and family income security planning.', 'heart-handshake', TRUE, NULL, 4),
    ('fixed-income', 'Fixed Income', 'Corporate FDs, NCDs, and sovereign-backed fixed-return instruments.', 'landmark', TRUE, NULL, 5),
    ('nps', 'National Pension System (NPS)', 'Tax-efficient long-term retirement corpus building via NPS.', 'piggy-bank', TRUE, NULL, 6),
    ('retirement-planning', 'Retirement Planning', 'Structured post-retirement cashflow and wealth preservation strategies.', 'compass', TRUE, NULL, 7),
    ('real-estate', 'Real Estate Advisory', 'Gated behind SHOW_REAL_ESTATE until RERA Gujarat registration is complete.', 'building-2', FALSE, 'SHOW_REAL_ESTATE', 8)
ON CONFLICT (slug) DO NOTHING;

-- Approved Tier A Statistics (as of October 2026)
INSERT INTO statistics (key, label, value_display, numeric_value, tier, is_approved, as_of_label, sort_order)
VALUES
    ('clients_served', 'Clients Served', '2,500+', 2500, 'A', TRUE, 'Figures as of October 2026', 1),
    ('mf_folios', 'Mutual Fund Folios', '1,200+', 1200, 'A', TRUE, 'Figures as of October 2026', 2),
    ('demat_accounts', 'Demat Accounts', '800+', 800, 'A', TRUE, 'Figures as of October 2026', 3),
    ('insurance_policies', 'Insurance Policies', '570+', 570, 'A', TRUE, 'Figures as of October 2026', 4)
ON CONFLICT (key) DO NOTHING;

COMMIT;

