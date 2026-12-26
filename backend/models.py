"""
Model ORM SQLAlchemy WaterWatch
- 6 Tabel Utama ERD Proposal: users, categories, reports, report_photos, report_status_histories, report_responses
- 2 Tabel Pendukung Dashboard Admin WaterWatch: articles, tickets
"""
from datetime import datetime
from sqlalchemy import Column, Integer, Float, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from db import Base


class UserModel(Base):
    __tablename__ = "users"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(40), default="user", nullable=False)
    account_status = Column(String(40), default="Aktif", nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    reports = relationship("ReportModel", back_populates="author", cascade="all, delete-orphan")


class CategoryModel(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(Text, nullable=False)

    reports = relationship("ReportModel", back_populates="category_rel")


class ReportModel(Base):
    __tablename__ = "reports"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    category_name = Column(String(100), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    location = Column(String(255), nullable=False)
    region = Column(String(100), nullable=False)
    urgency = Column(String(20), nullable=False)
    verification_status = Column(String(40), default="Menunggu Verifikasi", nullable=False)
    handling_status = Column(String(40), nullable=True)
    rejection_reason = Column(Text, nullable=True)
    date_label = Column(String(64), default="Hari ini")
    marker_left = Column(String(20), default="50%")
    marker_top = Column(String(20), default="50%")
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    author = relationship("UserModel", back_populates="reports")
    category_rel = relationship("CategoryModel", back_populates="reports")
    photos = relationship("ReportPhotoModel", back_populates="report", cascade="all, delete-orphan")
    status_histories = relationship("ReportStatusHistoryModel", back_populates="report", cascade="all, delete-orphan")
    responses = relationship("ReportResponseModel", back_populates="report", cascade="all, delete-orphan")


class ReportPhotoModel(Base):
    __tablename__ = "report_photos"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    report_id = Column(String(64), ForeignKey("reports.id"), nullable=False, index=True)
    photo_url = Column(Text, nullable=False)
    image_alt = Column(String(255), default="Foto pendukung laporan")
    mime_type = Column(String(50), default="image/jpeg")
    size_bytes = Column(Integer, default=0)

    report = relationship("ReportModel", back_populates="photos")


class ReportStatusHistoryModel(Base):
    __tablename__ = "report_status_histories"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    report_id = Column(String(64), ForeignKey("reports.id"), nullable=False, index=True)
    changed_by = Column(String(64), ForeignKey("users.id"), nullable=True)
    date_label = Column(String(64), nullable=False)
    status = Column(String(120), nullable=False)
    notes = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    report = relationship("ReportModel", back_populates="status_histories")


class ReportResponseModel(Base):
    __tablename__ = "report_responses"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    report_id = Column(String(64), ForeignKey("reports.id"), nullable=False, index=True)
    admin_id = Column(String(64), ForeignKey("users.id"), nullable=True)
    response_text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    report = relationship("ReportModel", back_populates="responses")


class ArticleModel(Base):
    __tablename__ = "articles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(255), nullable=False)
    category = Column(String(80), nullable=False)
    content = Column(Text, nullable=True, default="")
    date_label = Column(String(64), default="Hari ini")
    status = Column(String(30), default="Published", nullable=False)
    image = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class TicketModel(Base):
    __tablename__ = "tickets"

    id = Column(String(32), primary_key=True, index=True)
    subject = Column(String(255), nullable=False)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=True, index=True)
    sender = Column(String(120), nullable=False)
    initials = Column(String(8), nullable=False)
    priority = Column(String(30), default="Sedang", nullable=False)
    status = Column(String(30), default="Terbuka", nullable=False)
    time_label = Column(String(64), default="Baru saja")
    created_at = Column(DateTime, default=datetime.utcnow)
