import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import Settings

client = TestClient(app)

VERCEL_ORIGIN = "https://lotus-capital-orcin.vercel.app"
CUSTOM_DOMAIN_ORIGIN = "https://www.lotus-capital.in"


@pytest.mark.parametrize("origin", [VERCEL_ORIGIN, CUSTOM_DOMAIN_ORIGIN])
def test_cors_preflight_options_auth_login(origin: str):
    """Verify CORS preflight OPTIONS to /api/v1/auth/login returns 200 with credentials and allowed origin."""
    response = client.options(
        "/api/v1/auth/login",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type, X-Request-ID",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == origin
    assert response.headers.get("access-control-allow-credentials") == "true"
    assert "POST" in response.headers.get("access-control-allow-methods", "")


def test_default_settings_include_production_cors_origins():
    """Verify default backend settings include both production frontend origins."""
    default_settings = Settings(_env_file=None)
    assert VERCEL_ORIGIN in default_settings.ALL_CORS_ORIGINS
    assert CUSTOM_DOMAIN_ORIGIN in default_settings.ALL_CORS_ORIGINS

    cors_only_settings = Settings(_env_file=None, CORS_ORIGINS=f"{VERCEL_ORIGIN},{CUSTOM_DOMAIN_ORIGIN}")
    assert cors_only_settings.ALL_CORS_ORIGINS == [VERCEL_ORIGIN, CUSTOM_DOMAIN_ORIGIN]


def test_cors_preflight_options_double_slash_normalized():
    """Verify OPTIONS request with double slash (//api/v1/auth/login) is normalized and succeeds."""
    response = client.options(
        "http://testserver//api/v1/auth/login",
        headers={
            "Origin": VERCEL_ORIGIN,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type, X-Request-ID",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == VERCEL_ORIGIN


def test_post_login_double_slash_normalized_hits_endpoint():
    """Verify POST request with double slash (//api/v1/auth/login) reaches auth endpoint instead of 404."""
    response = client.post(
        "http://testserver//api/v1/auth/login",
        json={"email": "nonexistent@lotuscapital.in", "password": "DummyPassword123!"},
        headers={"Origin": VERCEL_ORIGIN},
    )
    # Reaching the endpoint returns 401 Unauthorized for invalid credentials, NOT 404 Not Found
    assert response.status_code == 401
    data = response.json()
    assert data["message"] == "Invalid email or password."
    assert data["error_code"] == "UNAUTHORIZED"


def test_root_and_api_health_endpoints():
    """Verify both /health and /api/v1/health return healthy status."""
    res1 = client.get("/api/v1/health")
    assert res1.status_code == 200
    assert res1.json()["status"] == "healthy"

    res2 = client.get("/health")
    assert res2.status_code == 200
    assert res2.json()["status"] == "healthy"


def test_cors_origin_validator_strips_trailing_slashes():
    """Verify that settings assemble_cors_origins cleans trailing slashes from all input formats."""
    # List format with trailing slash
    cleaned_list = Settings.assemble_cors_origins([
        "https://lotus-capital-orcin.vercel.app/",
        "http://localhost:5173///",
    ])
    assert cleaned_list == [
        "https://lotus-capital-orcin.vercel.app",
        "http://localhost:5173",
    ]

    # Comma-separated string format
    cleaned_str = Settings.assemble_cors_origins(
        "https://lotus-capital-orcin.vercel.app/, http://localhost:5173/"
    )
    assert cleaned_str == [
        "https://lotus-capital-orcin.vercel.app",
        "http://localhost:5173",
    ]

    # JSON array string format
    cleaned_json = Settings.assemble_cors_origins(
        '["https://lotus-capital-orcin.vercel.app/", "http://127.0.0.1:5173/"]'
    )
    assert cleaned_json == [
        "https://lotus-capital-orcin.vercel.app",
        "http://127.0.0.1:5173",
    ]
