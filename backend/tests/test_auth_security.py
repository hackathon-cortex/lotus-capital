import uuid
from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient

from app.main import app
from app.models.user import User
from app.core.security import (
    get_password_hash,
    create_access_token,
    clear_failed_logins,
    generate_totp_secret,
)

client = TestClient(app)


def _make_user(db_session, *, role: str = "admin", mfa_enabled: bool = False):
    email = f"auth_{uuid.uuid4().hex[:8]}@lotuscapital.in"
    password = "StrongAdminPass@2026!"
    secret = generate_totp_secret() if mfa_enabled else None
    user = User(
        full_name="Test Auth Admin",
        email=email,
        password_hash=get_password_hash(password),
        role=role,
        is_active=True,
        is_superuser=(role == "super_admin"),
        mfa_enabled=mfa_enabled,
        mfa_secret=secret,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user, password


def test_public_register_blocked_and_superadmin_allowed(db_session):
    clear_failed_logins()
    payload = {
        "full_name": "Intruder Account",
        "email": f"intruder_{uuid.uuid4().hex[:8]}@lotuscapital.in",
        "password": "IntruderPass@2026!",
        "role": "admin",
    }

    # Unauthenticated caller cannot self-register as admin
    anon_res = client.post("/api/v1/auth/register", json=payload)
    assert anon_res.status_code == 401

    # Regular admin cannot register new accounts either (super_admin only)
    admin_u, _ = _make_user(db_session, role="admin")
    admin_token = create_access_token({"sub": str(admin_u.id), "email": admin_u.email, "role": "admin", "v": admin_u.session_version})
    reg_admin_res = client.post(
        "/api/v1/auth/register",
        json=payload,
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert reg_admin_res.status_code == 403

    # Super admin succeeds
    super_u, _ = _make_user(db_session, role="super_admin")
    super_token = create_access_token({"sub": str(super_u.id), "email": super_u.email, "role": "super_admin", "v": super_u.session_version})
    ok_res = client.post(
        "/api/v1/auth/register",
        json=payload,
        headers={"Authorization": f"Bearer {super_token}"},
    )
    assert ok_res.status_code == 201


def test_end_to_end_login_me_refresh_and_logout_all(db_session):
    clear_failed_logins()
    user, password = _make_user(db_session, role="admin")

    login_res = client.post("/api/v1/auth/login", json={"email": user.email, "password": password})
    assert login_res.status_code == 200
    body = login_res.json()
    access = body["access_token"]
    refresh = body["refresh_token"]
    assert access and refresh

    me_res = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == user.email

    refresh_res = client.post("/api/v1/auth/refresh", json={"refresh_token": refresh})
    assert refresh_res.status_code == 200
    new_access = refresh_res.json()["access_token"]
    assert new_access

    # Logout all immediately invalidates previously issued access tokens too
    logout_all_res = client.post(
        "/api/v1/auth/logout-all",
        headers={"Authorization": f"Bearer {new_access}"},
    )
    assert logout_all_res.status_code == 200

    stale_me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access}"})
    assert stale_me.status_code == 401
    stale_new_me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {new_access}"})
    assert stale_new_me.status_code == 401


def test_five_failed_login_attempts_triggers_lockout_timer(db_session):
    clear_failed_logins()
    user, correct_password = _make_user(db_session, role="admin")
    test_ip = "203.0.113.55"

    # Attempts 1..4 fail with 401
    for idx in range(4):
        res = client.post(
            "/api/v1/auth/login",
            json={"email": user.email, "password": f"WrongPass#{idx}!!"},
            headers={"X-Forwarded-For": test_ip},
        )
        assert res.status_code == 401

    # Attempt 5 immediately triggers 15-minute lockout timer (429 + Retry-After + retry_after_seconds)
    fifth_res = client.post(
        "/api/v1/auth/login",
        json={"email": user.email, "password": "WrongPass#5!!"},
        headers={"X-Forwarded-For": test_ip},
    )
    assert fifth_res.status_code == 429
    assert int(fifth_res.headers.get("Retry-After", "0")) >= 890
    assert fifth_res.json()["retry_after_seconds"] >= 890

    # Even supplying the CORRECT password during lockout timer must remain blocked with 429
    blocked_correct = client.post(
        "/api/v1/auth/login",
        json={"email": user.email, "password": correct_password},
        headers={"X-Forwarded-For": test_ip},
    )
    assert blocked_correct.status_code == 429
    assert blocked_correct.json()["retry_after_seconds"] > 0

    # After cooldown expires, correct login succeeds cleanly and resets failed counter
    db_session.refresh(user)
    user.locked_until = datetime.now(timezone.utc) - timedelta(seconds=1)
    db_session.commit()
    clear_failed_logins(test_ip, user.email)

    ok_after_unlock = client.post(
        "/api/v1/auth/login",
        json={"email": user.email, "password": correct_password},
        headers={"X-Forwarded-For": test_ip},
    )
    assert ok_after_unlock.status_code == 200
    db_session.refresh(user)
    assert user.failed_login_attempts == 0


def test_five_failed_attempts_for_unknown_email_locks_out_uniformly():
    clear_failed_logins()
    unknown_email = f"nobody_{uuid.uuid4().hex[:8]}@lotuscapital.in"
    test_ip = "203.0.113.77"

    for idx in range(4):
        res = client.post(
            "/api/v1/auth/login",
            json={"email": unknown_email, "password": f"WrongPass#{idx}!!"},
            headers={"X-Forwarded-For": test_ip},
        )
        assert res.status_code == 401

    fifth_res = client.post(
        "/api/v1/auth/login",
        json={"email": unknown_email, "password": "WrongPass#5!!"},
        headers={"X-Forwarded-For": test_ip},
    )
    assert fifth_res.status_code == 429
    assert fifth_res.json()["retry_after_seconds"] >= 890
