import pytest
from app.models.partner import Partner
from app.models.user import User
from app.models.audit_log import AuditLog
from app.services.partner_service import PartnerService
from app.schemas.partner import PartnerCreate, PartnerUpdate


def test_public_partners_only_returns_confirmed_and_permitted(db_session):
    service = PartnerService(db_session)
    public_partners = service.get_public_partners()

    # Must contain confirmed and permitted partners
    assert len(public_partners) > 0
    for p in public_partners:
        assert p.confirmed is True
        assert p.permissionToDisplay is True

    # bajaj_allianz is pending permission and not confirmed, so it must not be in public
    partner_ids = [p.id for p in public_partners]
    assert "bajaj_allianz" not in partner_ids


def test_public_partners_category_filtering(db_session):
    service = PartnerService(db_session)
    developers = service.get_public_partners(category="developer")
    assert len(developers) == 9
    developer_names = [d.displayName for d in developers]
    assert "Goyal" in developer_names
    assert "Safal" in developer_names
    assert "Gift City" in developer_names
    assert "Adani" in developer_names
    assert "Godrej Properties" in developer_names

    lenders = service.get_public_partners(category="lender")
    assert len(lenders) == 5
    lender_names = [l.displayName for l in lenders]
    assert "Andromeda" in lender_names
    assert "HDFC Bank" in lender_names
    assert "SBI" in lender_names

    # Hospitals are excluded from partners data
    hospitals = service.get_public_partners(category="hospital-client")
    assert len(hospitals) == 0


def test_admin_partner_crud_and_audit_logging(db_session):
    service = PartnerService(db_session)
    admin_user = db_session.query(User).filter(User.role == "super_admin").first()

    # 1. Create a partner
    new_partner = PartnerCreate(
        id="test_partner_alpha",
        displayName="Alpha Developers",
        category="developer",
        relationshipLabel="Associate developer",
        confirmed=True,
        permissionToDisplay=True,
        logo=None,
        needsNameConfirmation=True,
        order=99,
        status="published",
    )
    created = service.create_partner(new_partner, user_id=admin_user.id, ip_address="127.0.0.1")
    assert created.id == "test_partner_alpha"
    assert created.displayName == "Alpha Developers"

    # Verify audit log was created
    log = (
        db_session.query(AuditLog)
        .filter(AuditLog.entity_type == "partner", AuditLog.entity_id == "test_partner_alpha")
        .first()
    )
    assert log is not None
    assert log.action == "PARTNER_CREATED"

    # 2. Update partner
    update_payload = PartnerUpdate(displayName="Alpha Estates", permissionToDisplay=False)
    updated = service.update_partner("test_partner_alpha", update_payload, user_id=admin_user.id, ip_address="127.0.0.1")
    assert updated.displayName == "Alpha Estates"
    assert updated.permissionToDisplay is False

    # Since permissionToDisplay is now False, it must disappear from public
    public_items = service.get_public_partners(category="developer")
    assert not any(p.id == "test_partner_alpha" for p in public_items)

    # 3. Reorder
    service.reorder_partners([{"id": "test_partner_alpha", "order": 1}], user_id=admin_user.id)
    p_refreshed = db_session.get(Partner, "test_partner_alpha")
    assert p_refreshed.order == 1

    # 4. Delete
    service.delete_partner("test_partner_alpha", user_id=admin_user.id, ip_address="127.0.0.1")
    assert db_session.get(Partner, "test_partner_alpha") is None
