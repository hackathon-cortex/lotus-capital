from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.dependencies.database import get_db
from app.schemas.partner import PartnerPublicRead
from app.schemas.common import APIResponse
from app.services.partner_service import PartnerService

router = APIRouter()


@router.get(
    "/partners",
    response_model=APIResponse[List[PartnerPublicRead]],
    summary="Get Confirmed and Permitted Public Partners and Associates",
)
def get_public_partners(
    category: Optional[str] = Query(None, description="insurer, broking, developer, lender, hospital-client"),
    db: Session = Depends(get_db),
):
    service = PartnerService(db)
    items = service.get_public_partners(category=category)
    return APIResponse(
        success=True,
        message="Partners retrieved successfully.",
        data=items,
    )


@router.get(
    "/content/partners",
    response_model=APIResponse[List[PartnerPublicRead]],
    summary="Alias for Public Partners and Associates",
)
def get_content_partners_alias(
    category: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    service = PartnerService(db)
    items = service.get_public_partners(category=category)
    return APIResponse(
        success=True,
        message="Partners retrieved successfully.",
        data=items,
    )
