import re
import time
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict, AliasChoices, model_validator


class PartnerBase(BaseModel):
    model_config = ConfigDict(strict=True, populate_by_name=True)

    displayName: str = Field(
        ...,
        validation_alias=AliasChoices("displayName", "display_name"),
        serialization_alias="displayName",
    )
    category: str = Field(..., description="insurer, broking, developer, lender, hospital-client")
    relationshipLabel: str = Field(
        ...,
        validation_alias=AliasChoices("relationshipLabel", "relationship_label"),
        serialization_alias="relationshipLabel",
    )
    confirmed: bool = Field(default=False)
    permissionToDisplay: bool = Field(
        default=False,
        validation_alias=AliasChoices("permissionToDisplay", "permission_to_display"),
        serialization_alias="permissionToDisplay",
    )
    logo: Optional[str] = None
    needsNameConfirmation: bool = Field(
        default=False,
        validation_alias=AliasChoices("needsNameConfirmation", "needs_name_confirmation"),
        serialization_alias="needsNameConfirmation",
    )
    order: int = 0
    status: str = "published"


class PartnerCreate(PartnerBase):
    id: Optional[str] = None

    @model_validator(mode="before")
    @classmethod
    def generate_id_if_missing(cls, data: Any) -> Any:
        if isinstance(data, dict) and not data.get("id"):
            name = str(data.get("displayName") or data.get("display_name") or "partner")
            slug = re.sub(r"[^a-zA-Z0-9]+", "-", name).strip("-").lower()
            data["id"] = f"{slug}-{int(time.time())}" if not slug else slug
        return data


class PartnerUpdate(BaseModel):
    model_config = ConfigDict(strict=True, populate_by_name=True)

    displayName: Optional[str] = Field(
        None,
        validation_alias=AliasChoices("displayName", "display_name"),
        serialization_alias="displayName",
    )
    category: Optional[str] = None
    relationshipLabel: Optional[str] = Field(
        None,
        validation_alias=AliasChoices("relationshipLabel", "relationship_label"),
        serialization_alias="relationshipLabel",
    )
    confirmed: Optional[bool] = None
    permissionToDisplay: Optional[bool] = Field(
        None,
        validation_alias=AliasChoices("permissionToDisplay", "permission_to_display"),
        serialization_alias="permissionToDisplay",
    )
    logo: Optional[str] = None
    needsNameConfirmation: Optional[bool] = Field(
        None,
        validation_alias=AliasChoices("needsNameConfirmation", "needs_name_confirmation"),
        serialization_alias="needsNameConfirmation",
    )
    order: Optional[int] = None
    status: Optional[str] = None
    publishedAt: Optional[datetime] = Field(
        None,
        validation_alias=AliasChoices("publishedAt", "published_at"),
        serialization_alias="publishedAt",
    )


class PartnerPublicRead(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str
    displayName: str
    category: str
    relationshipLabel: str
    confirmed: bool
    permissionToDisplay: bool
    logo: Optional[str] = None
    needsNameConfirmation: bool
    order: int
    publishedAt: Optional[datetime] = None


class PartnerAdminRead(PartnerPublicRead):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    status: str
    createdAt: datetime
    updatedAt: datetime


class PartnerOrderItem(BaseModel):
    model_config = ConfigDict(strict=True)

    id: Any
    order: int


class PartnerReorderRequest(BaseModel):
    model_config = ConfigDict(strict=True)

    orders: List[Dict[str, Any]]
