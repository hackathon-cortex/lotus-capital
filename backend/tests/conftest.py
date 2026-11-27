import pytest
from app.db.session import SessionLocal
from app.models.user import User


@pytest.fixture
def db_session():
    db = SessionLocal()
    yield db
    db.close()


@pytest.fixture
def admin_user(db_session):
    user = db_session.query(User).filter(User.role == "super_admin").first()
    if not user:
        user = User(
            full_name="Super Admin",
            email="superadmin@lotuscapital.in",
            password_hash="testhash",
            role="super_admin",
            is_active=True,
            is_superuser=True,
        )
        db_session.add(user)
        db_session.commit()
    return user
