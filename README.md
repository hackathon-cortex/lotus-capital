# Lotus Capital — External PostgreSQL Database

Standalone external **PostgreSQL 16** database package for **Lotus Capital: Web Platform and Admin Console** (FastAPI + SQLAlchemy 2.0 + Alembic).

## Files Included

| File | Purpose |
| ---- | ------- |
| [DATABASE_DESIGN.md](DATABASE_DESIGN.md) | ER diagram (Mermaid), table design, IST timezone alignment, compliance & gating rules |
| [docker-compose.yml](docker-compose.yml) | External PostgreSQL 16 container (`Asia/Kolkata` timezone, persistent volume, healthcheck) |
| [.env.example](.env.example) | Sample environment variables & SQLAlchemy `DATABASE_URL` |
| [sql/001_initial_schema.sql](sql/001_initial_schema.sql) | Full PostgreSQL DDL: enums, 12 tables, constraints, indexes, triggers |
| [sql/002_seed_reference_data.sql](sql/002_seed_reference_data.sql) | Zero-record compliant reference seed (services + Tier A baseline stats only) |
| [sqlalchemy/database.py](sqlalchemy/database.py) | SQLAlchemy 2.0 engine, `SessionLocal`, `Base`, `get_db`, `check_db_health` |
| [sqlalchemy/models.py](sqlalchemy/models.py) | SQLAlchemy 2.0 ORM models matching the PostgreSQL schema |

## Quick Start

1. **Create `.env` from the template** and set a strong password:
   ```bash
   cp .env.example .env
   ```

2. **Start the external PostgreSQL container**:
   ```bash
   docker compose up -d
   ```
   On first boot, Docker automatically runs `sql/001_initial_schema.sql` and `sql/002_seed_reference_data.sql`.

3. **Verify health**:
   ```bash
   docker compose ps
   ```

## Connecting Your Existing FastAPI Backend

1. Install the PostgreSQL driver in your `backend/.venv`:
   ```bash
   pip install "psycopg[binary]"
   ```
2. Set `DATABASE_URL` in your `backend/.env`:
   ```env
   DATABASE_URL=postgresql+psycopg://lotus_app:change_me_strong_password@127.0.0.1:5432/lotus_capital
   ```
3. Copy or adapt `sqlalchemy/database.py` and `sqlalchemy/models.py` into `backend/app/db/` and `backend/app/models/`, then start FastAPI (`uvicorn app.main:app --reload`) so it bootstraps the initial `super_admin` (`admin@lotuscapital.in`) idempotently.

