from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict


class PartnerBase(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    displayName: str = Field(..., alias="displayName")
    category: str = Field(..., description="insurer, broking, developer, lender, hospital-client")
    relationshipLabel: str = Field(..., alias="relationshipLabel")
    confirmed: bool = Field(default=False)
    permissionToDisplay: bool = Field(default=False, alias="permissionToDisplay")
    logo: Optional[str] = None
    needsNameConfirmation: bool = Field(default=False, alias="needsNameConfirmation")
    order: int = 0
    status: str = "published"


class PartnerCreate(PartnerBase):
    id: str


class PartnerUpdate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    displayName: Optional[str] = Field(None, alias="displayName")
    category: Optional[str] = None
    relationshipLabel: Optional[str] = Field(None, alias="relationshipLabel")
    confirmed: Optional[bool] = None
    permissionToDisplay: Optional[bool] = Field(None, alias="permissionToDisplay")
    logo: Optional[str] = None
    needsNameConfirmation: Optional[bool] = Field(None, alias="needsNameConfirmation")
    order: Optional[int] = None
    status: Optional[str] = None
    publishedAt: Optional[datetime] = Field(None, alias="publishedAt")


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


class PartnerReorderRequest(BaseModel):
    orders: List[Dict[str, Any]]
