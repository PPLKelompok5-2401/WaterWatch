"""
Skema Pydantic & Serializer JSON WaterWatch Backend v3 (7 CRUD Penuh)
"""
from typing import Optional
from pydantic import BaseModel


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str


class UpdateProfileRequest(BaseModel):
    name: str


class AdminUserCreateRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str = "user"
    account_status: str = "Aktif"


class AdminUserUpdateRequest(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    account_status: Optional[str] = None


class CategoryBase(BaseModel):
    name: str
    description: str


class CategoryOut(CategoryBase):
    id: int

    class Config:
        from_attributes = True


class CreateReportRequest(BaseModel):
    title: str
    category: str
    description: str
    location: str
    region: str
    urgency: str
    photo: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class UpdateReportRequest(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    region: Optional[str] = None
    urgency: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class RejectReportRequest(BaseModel):
    reason: str


class UpdateHandlingStatusRequest(BaseModel):
    handlingStatus: str
    note: Optional[str] = None


class AdminResponseRequest(BaseModel):
    response_text: str


class AdminResponseUpdateRequest(BaseModel):
    response_text: str


class ArticleCreateRequest(BaseModel):
    title: str
    category: str
    content: Optional[str] = ""
    date: str = "Hari ini"
    status: str = "Published"
    image: str = "https://images.unsplash.com/photo-1643216629413-a33aece1d915?auto=format&fit=crop&w=480&q=80"


class ArticleUpdateRequest(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    content: Optional[str] = None
    status: Optional[str] = None
    image: Optional[str] = None


class TicketCreateRequest(BaseModel):
    subject: str
    sender: Optional[str] = None
    priority: str = "Sedang"


class TicketUpdateRequest(BaseModel):
    subject: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None


def serialize_photo(photo_model) -> dict:
    return {
        "id": photo_model.id,
        "reportId": photo_model.report_id,
        "url": photo_model.photo_url,
        "alt": photo_model.image_alt,
        "mimeType": photo_model.mime_type,
        "sizeBytes": photo_model.size_bytes,
    }


def serialize_response(resp_model) -> dict:
    return {
        "id": resp_model.id,
        "reportId": resp_model.report_id,
        "adminId": resp_model.admin_id,
        "text": resp_model.response_text,
        "createdAt": resp_model.created_at.strftime("%d %b %Y, %H.%M") if resp_model.created_at else "",
    }


def serialize_report(report_model, include_reporter_name: bool = False) -> dict:
    photos_list = [serialize_photo(p) for p in report_model.photos]
    primary_photo = photos_list[0]["url"] if photos_list else ""
    primary_alt = photos_list[0]["alt"] if photos_list else f"Foto pendukung untuk {report_model.title}"
    response_items = [serialize_response(r) for r in report_model.responses]

    data = {
        "id": report_model.id,
        "userId": report_model.user_id,
        "title": report_model.title,
        "category": report_model.category_name,
        "description": report_model.description,
        "location": report_model.location,
        "region": report_model.region,
        "urgency": report_model.urgency,
        "photo": primary_photo,
        "photos": photos_list,
        "createdAt": report_model.date_label,
        "verificationStatus": report_model.verification_status,
        "handlingStatus": report_model.handling_status,
        "rejectionReason": report_model.rejection_reason,
        "adminResponses": [r["text"] for r in response_items],
        "adminResponseItems": response_items,
        "date": report_model.date_label,
        "image": primary_photo,
        "imageAlt": primary_alt,
        "marker": {"left": report_model.marker_left, "top": report_model.marker_top},
        "latitude": report_model.latitude,
        "longitude": report_model.longitude,
        "timeline": [
            {"date": h.date_label, "title": h.status, "note": h.notes}
            for h in report_model.status_histories
        ],
    }
    if include_reporter_name:
        data["reporterName"] = report_model.author.name if report_model.author else report_model.user_id
    return data
