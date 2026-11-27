import json
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.partner import Partner
from app.schemas.partner import (
    PartnerCreate,
    PartnerUpdate,
    PartnerPublicRead,
    PartnerAdminRead,
)
from app.core.config import settings
from app.core.exceptions import NotFoundException, BadRequestException
from app.services.audit_service import AuditService


class PartnerService:
    def __init__(self, db: Session):
        self.db = db

    def sync_from_json_if_empty(self) -> None:
        """Seed partners from content/data/partners.json if table is empty."""
        count = self.db.query(Partner).count()
        if count > 0:
            return

        partners_file = settings.CONTENT_DATA_DIR / "partners.json"
        if not partners_file.exists():
            return

        try:
            with open(partners_file, "r", encoding="utf-8") as f:
                data = json.load(f)

            for item in data:
                published_at = None
                if item.get("publishedAt"):
                    try:
                        published_at = datetime.fromisoformat(item["publishedAt"].replace("Z", "+00:00"))
                    except Exception:
                        published_at = datetime.now(timezone.utc)

                partner = Partner(
                    id=item["id"],
                    display_name=item.get("displayName") or item.get("name", ""),
                    category=item.get("category", "insurer"),
                    relationship_label=item.get("relationshipLabel", "Empanelled Partner"),
                    confirmed=bool(item.get("confirmed", False)),
                    permission_to_display=bool(item.get("permissionToDisplay", False)),
                    logo=item.get("logo"),
                    needs_name_confirmation=bool(item.get("needsNameConfirmation", False)),
                    order=int(item.get("order", 0)),
                    published_at=published_at,
                    status=item.get("status", "published"),
                )
                self.db.add(partner)

            self.db.commit()
        except Exception as e:
            self.db.rollback()

    def get_public_partners(self, category: Optional[str] = None) -> List[PartnerPublicRead]:
        self.sync_from_json_if_empty()
        query = (
            select(Partner)
            .where(
                Partner.confirmed.is_(True),
                Partner.permission_to_display.is_(True),
                Partner.status == "published",
            )
            .order_by(Partner.order.asc(), Partner.display_name.asc())
        )
        if category:
            query = query.where(Partner.category == category)

        items = self.db.execute(query).scalars().all()
        return [
            PartnerPublicRead(
                id=p.id,
                displayName=p.display_name,
                category=p.category,
                relationshipLabel=p.relationship_label,
                confirmed=p.confirmed,
                permissionToDisplay=p.permission_to_display,
                logo=p.logo,
                needsNameConfirmation=p.needs_name_confirmation,
                order=p.order,
                publishedAt=p.published_at,
            )
            for p in items
        ]

    def list_admin_partners(self, category: Optional[str] = None) -> List[PartnerAdminRead]:
        self.sync_from_json_if_empty()
        query = select(Partner).order_by(Partner.order.asc(), Partner.display_name.asc())
        if category:
            query = query.where(Partner.category == category)

        items = self.db.execute(query).scalars().all()
        return [
            PartnerAdminRead(
                id=p.id,
                displayName=p.display_name,
                category=p.category,
                relationshipLabel=p.relationship_label,
                confirmed=p.confirmed,
                permissionToDisplay=p.permission_to_display,
                logo=p.logo,
                needsNameConfirmation=p.needs_name_confirmation,
                order=p.order,
                publishedAt=p.published_at,
                status=p.status,
                createdAt=p.created_at,
                updatedAt=p.updated_at,
            )
            for p in items
        ]

    def create_partner(
        self,
        payload: PartnerCreate,
        user_id: int,
        ip_address: Optional[str] = None,
    ) -> PartnerAdminRead:
        existing = self.db.get(Partner, payload.id)
        if existing:
            raise BadRequestException(f"Partner with ID '{payload.id}' already exists.")

        published_at = datetime.now(timezone.utc) if payload.status == "published" else None

        partner = Partner(
            id=payload.id.strip(),
            display_name=payload.displayName.strip(),
            category=payload.category.strip(),
            relationship_label=payload.relationshipLabel.strip(),
            confirmed=payload.confirmed,
            permission_to_display=payload.permissionToDisplay,
            logo=payload.logo,
            needs_name_confirmation=payload.needsNameConfirmation,
            order=payload.order,
            published_at=published_at,
            status=payload.status,
        )
        self.db.add(partner)
        self.db.commit()
        self.db.refresh(partner)

        AuditService.log_action(
            db=self.db,
            action="PARTNER_CREATED",
            entity_type="partner",
            entity_id=partner.id,
            user_id=user_id,
            metadata={"displayName": partner.display_name, "category": partner.category},
            ip_address=ip_address,
        )

        return PartnerAdminRead(
            id=partner.id,
            displayName=partner.display_name,
            category=partner.category,
            relationshipLabel=partner.relationship_label,
            confirmed=partner.confirmed,
            permissionToDisplay=partner.permission_to_display,
            logo=partner.logo,
            needsNameConfirmation=partner.needs_name_confirmation,
            order=partner.order,
            publishedAt=partner.published_at,
            status=partner.status,
            createdAt=partner.created_at,
            updatedAt=partner.updated_at,
        )

    def update_partner(
        self,
        partner_id: str,
        payload: PartnerUpdate,
        user_id: int,
        ip_address: Optional[str] = None,
    ) -> PartnerAdminRead:
        partner = self.db.get(Partner, partner_id)
        if not partner:
            raise NotFoundException(f"Partner with ID '{partner_id}' not found.")

        if payload.displayName is not None:
            partner.display_name = payload.displayName.strip()
        if payload.category is not None:
            partner.category = payload.category.strip()
        if payload.relationshipLabel is not None:
            partner.relationship_label = payload.relationshipLabel.strip()
        if payload.confirmed is not None:
            partner.confirmed = payload.confirmed
        if payload.permissionToDisplay is not None:
            partner.permission_to_display = payload.permissionToDisplay
        if payload.logo is not None:
            partner.logo = payload.logo
        if payload.needsNameConfirmation is not None:
            partner.needs_name_confirmation = payload.needsNameConfirmation
        if payload.order is not None:
            partner.order = payload.order
        if payload.status is not None:
            partner.status = payload.status
            if payload.status == "published" and not partner.published_at:
                partner.published_at = datetime.now(timezone.utc)
            elif payload.status != "published":
                partner.published_at = None
        if payload.publishedAt is not None:
            partner.published_at = payload.publishedAt

        partner.updated_at = datetime.now(timezone.utc)
        self.db.commit()
        self.db.refresh(partner)

        AuditService.log_action(
            db=self.db,
            action="PARTNER_UPDATED",
            entity_type="partner",
            entity_id=partner.id,
            user_id=user_id,
            metadata={"displayName": partner.display_name, "category": partner.category, "status": partner.status},
            ip_address=ip_address,
        )

        return PartnerAdminRead(
            id=partner.id,
            displayName=partner.display_name,
            category=partner.category,
            relationshipLabel=partner.relationship_label,
            confirmed=partner.confirmed,
            permissionToDisplay=partner.permission_to_display,
            logo=partner.logo,
            needsNameConfirmation=partner.needs_name_confirmation,
            order=partner.order,
            publishedAt=partner.published_at,
            status=partner.status,
            createdAt=partner.created_at,
            updatedAt=partner.updated_at,
        )

    def delete_partner(
        self,
        partner_id: str,
        user_id: int,
        ip_address: Optional[str] = None,
    ) -> None:
        partner = self.db.get(Partner, partner_id)
        if not partner:
            raise NotFoundException(f"Partner with ID '{partner_id}' not found.")

        AuditService.log_action(
            db=self.db,
            action="PARTNER_DELETED",
            entity_type="partner",
            entity_id=partner.id,
            user_id=user_id,
            metadata={"displayName": partner.display_name, "category": partner.category},
            ip_address=ip_address,
        )

        self.db.delete(partner)
        self.db.commit()

    def reorder_partners(
        self,
        orders: List[Dict[str, Any]],
        user_id: int,
        ip_address: Optional[str] = None,
    ) -> None:
        for item in orders:
            p_id = item.get("id")
            new_order = item.get("order")
            if p_id and new_order is not None:
                p = self.db.get(Partner, str(p_id))
                if p:
                    p.order = int(new_order)
        self.db.commit()

        AuditService.log_action(
            db=self.db,
            action="PARTNERS_REORDERED",
            entity_type="partner",
            entity_id="bulk",
            user_id=user_id,
            metadata={"count": len(orders)},
            ip_address=ip_address,
        )
