from datetime import date, datetime
from typing import Generic, TypeVar, Optional, List, Any, Annotated
from pydantic import BaseModel, Field, BeforeValidator

T = TypeVar("T")


def parse_strict_date(v: Any) -> Optional[date]:
    """Strict date validator: accepts only valid ISO date strings (YYYY-MM-DD) or date instances.
    Rejects booleans, integers, floats, malformed formats, and impossible calendar dates."""
    if v is None:
        return None
    if isinstance(v, bool):
        raise ValueError("Boolean values are not permitted for dates.")
    if isinstance(v, date):
        return v
    if isinstance(v, str):
        v_str = v.strip()
        if not v_str:
            return None
        try:
            return datetime.strptime(v_str, "%Y-%m-%d").date()
        except ValueError:
            raise ValueError("Invalid date format or impossible calendar date. Expected YYYY-MM-DD.")
    raise ValueError("Date must be an ISO date string (YYYY-MM-DD) or date object.")


StrictDate = Annotated[date, BeforeValidator(parse_strict_date)]
StrictOptionalDate = Annotated[Optional[date], BeforeValidator(parse_strict_date)]


class APIResponse(BaseModel, Generic[T]):
    success: bool = True
    message: str = "Operation successful"
    data: Optional[T] = None


class PaginatedResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
    total_pages: int

