import pytest
from datetime import date
from fastapi.testclient import TestClient
from app.main import app
from app.schemas.statistics import StatisticCreate, StatisticUpdate
from app.schemas.partner import PartnerCreate, PartnerUpdate
from app.schemas.content import ContentCreate, ContentUpdate
from app.schemas.auth import LoginRequest, UserCreate
from app.schemas.enquiry import EnquiryCreate, AdminEnquiryCreate
from app.api.v1.endpoints.admin import FollowUpCreate
from pydantic import ValidationError


client = TestClient(app)


# -------------------------------------------------------------
# 1. Pydantic Model-Level Strict Type Validation Tests
# -------------------------------------------------------------

class TestStrictStatisticsValidation:
    def test_statistics_accepts_valid_string_value_and_iso_date(self):
        payload = {
            "value": "50",
            "as_of_date": "2026-03-31",
            "source_note": "Audited AUM aggregation report",
            "approval_status": "approved",
        }
        update = StatisticUpdate.model_validate(payload)
        assert update.value == "50"
        assert update.as_of_date == date(2026, 3, 31)
        assert update.source_note == "Audited AUM aggregation report"

    def test_statistics_accepts_formatted_string_values(self):
        for formatted in ["2,500+", "1,200+", "₹50 Cr+", "98.4%", "10+"]:
            update = StatisticUpdate.model_validate({"value": formatted})
            assert update.value == formatted

    def test_statistics_rejects_integer_for_string_value(self):
        with pytest.raises(ValidationError) as exc:
            StatisticUpdate.model_validate({"value": 50})
        assert "Input should be a valid string" in str(exc.value)

    def test_statistics_rejects_float_for_string_value(self):
        with pytest.raises(ValidationError) as exc:
            StatisticUpdate.model_validate({"value": 50.5})
        assert "Input should be a valid string" in str(exc.value)

    def test_statistics_rejects_boolean_for_string_value(self):
        with pytest.raises(ValidationError) as exc:
            StatisticUpdate.model_validate({"value": True})
        assert "Input should be a valid string" in str(exc.value)

    def test_statistics_rejects_boolean_for_date(self):
        with pytest.raises(ValidationError) as exc:
            StatisticUpdate.model_validate({"as_of_date": True})
        assert "Boolean values are not permitted for dates" in str(exc.value)

    def test_statistics_rejects_integer_for_date(self):
        with pytest.raises(ValidationError) as exc:
            StatisticUpdate.model_validate({"as_of_date": 20260331})
        assert "Date must be an ISO date string" in str(exc.value)

    def test_statistics_rejects_impossible_calendar_date(self):
        with pytest.raises(ValidationError) as exc:
            StatisticUpdate.model_validate({"as_of_date": "2026-02-30"})
        assert "impossible calendar date" in str(exc.value)


class TestStrictPartnerValidation:
    def test_partner_accepts_valid_types_and_aliases(self):
        payload = {
            "id": "partner-1",
            "displayName": "Care Health Insurance",
            "category": "insurer",
            "relationshipLabel": "Authorised Provider",
            "confirmed": True,
            "permissionToDisplay": True,
            "order": 1,
        }
        partner = PartnerCreate.model_validate(payload)
        assert partner.displayName == "Care Health Insurance"
        assert partner.confirmed is True
        assert partner.order == 1

    def test_partner_rejects_integer_for_boolean(self):
        with pytest.raises(ValidationError) as exc:
            PartnerCreate.model_validate({
                "id": "partner-1",
                "displayName": "Care Health",
                "category": "insurer",
                "relationshipLabel": "Authorised Provider",
                "confirmed": 1,  # Integer 1 rejected for boolean
            })
        assert "Input should be a valid boolean" in str(exc.value)

    def test_partner_rejects_string_for_boolean(self):
        with pytest.raises(ValidationError) as exc:
            PartnerCreate.model_validate({
                "id": "partner-1",
                "displayName": "Care Health",
                "category": "insurer",
                "relationshipLabel": "Authorised Provider",
                "confirmed": "true",  # String "true" rejected for boolean
            })
        assert "Input should be a valid boolean" in str(exc.value)

    def test_partner_rejects_numeric_string_for_integer_order(self):
        with pytest.raises(ValidationError) as exc:
            PartnerCreate.model_validate({
                "id": "partner-1",
                "displayName": "Care Health",
                "category": "insurer",
                "relationshipLabel": "Authorised Provider",
                "order": "1",  # String "1" rejected for integer
            })
        assert "Input should be a valid integer" in str(exc.value)

    def test_partner_rejects_float_for_integer_order(self):
        with pytest.raises(ValidationError) as exc:
            PartnerCreate.model_validate({
                "id": "partner-1",
                "displayName": "Care Health",
                "category": "insurer",
                "relationshipLabel": "Authorised Provider",
                "order": 1.5,
            })
        assert "Input should be a valid integer" in str(exc.value)


class TestStrictEnquiryValidation:
    def test_enquiry_rejects_integer_for_mobile(self):
        with pytest.raises(ValidationError) as exc:
            EnquiryCreate.model_validate({
                "full_name": "Test User",
                "mobile": 9825012345,  # Integer rejected for mobile string
                "consent": True,
            })
        assert "Input should be a valid string" in str(exc.value)

    def test_enquiry_rejects_integer_for_consent(self):
        with pytest.raises(ValidationError) as exc:
            EnquiryCreate.model_validate({
                "full_name": "Test User",
                "mobile": "9825012345",
                "consent": 1,  # Integer 1 rejected for bool
            })
        assert "Input should be a valid boolean" in str(exc.value)

    def test_enquiry_rejects_string_for_consent(self):
        with pytest.raises(ValidationError) as exc:
            EnquiryCreate.model_validate({
                "full_name": "Test User",
                "mobile": "9825012345",
                "consent": "true",
            })
        assert "Input should be a valid boolean" in str(exc.value)


class TestStrictContentValidation:
    def test_content_accepts_valid_cms_types(self):
        for ctype in ["page", "service", "faq", "insight", "team", "testimonial", "achievement"]:
            c = ContentCreate.model_validate({
                "content_type": ctype,
                "slug": f"test-{ctype}",
                "title": f"Title {ctype}",
                "content_json": {"key": "val"},
            })
            assert c.content_type == ctype

    def test_content_rejects_unknown_content_type(self):
        with pytest.raises(ValidationError):
            ContentCreate.model_validate({
                "content_type": "unknown_type_xyz",
                "slug": "test-slug",
                "title": "Test Title",
                "content_json": {},
            })


# -------------------------------------------------------------
# 2. HTTP Endpoint Level Strict Validation & 422 Response Tests
# -------------------------------------------------------------

def test_http_enquiry_rejects_type_mismatches_with_422():
    # 1. Integer for mobile
    res1 = client.post("/api/v1/enquiries", json={
        "full_name": "Test Client",
        "mobile": 9825012345,  # Should be string
        "consent": True,
    })
    assert res1.status_code == 422
    data1 = res1.json()
    assert data1["success"] is False
    assert data1["error_code"] == "VALIDATION_ERROR"
    assert any("mobile" in d and "valid string" in d for d in data1["details"])

    # 2. Integer for consent
    res2 = client.post("/api/v1/enquiries", json={
        "full_name": "Test Client",
        "mobile": "9825012345",
        "consent": 1,  # Should be boolean
    })
    assert res2.status_code == 422
    data2 = res2.json()
    assert any("consent" in d and "valid boolean" in d for d in data2["details"])


def test_http_auth_login_rejects_non_string_credentials_with_422():
    # Integer for password
    res = client.post("/api/v1/auth/login", json={
        "email": "test@lotuscapital.in",
        "password": 12345678,
    })
    assert res.status_code == 422
    data = res.json()
    assert any("password" in d and "valid string" in d for d in data["details"])
