export type HandlingStatus = "Belum Ditangani" | "Sedang Ditangani" | "Selesai";
export type VerificationStatus = "Menunggu Verifikasi" | "Disetujui" | "Ditolak";
export type UrgencyLevel = "Rendah" | "Sedang" | "Tinggi";
export type UserRole = "user" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface CategoryItem {
  id: number;
  name: string;
  description: string;
}

export interface TimelineEntry {
  id?: number;
  date: string;
  title: string;
  note: string;
}

export interface ReportPhotoItem {
  id: number;
  reportId: string;
  url: string;
  alt: string;
  mimeType: string;
  sizeBytes: number;
}

export interface AdminResponseItem {
  id: number;
  reportId: string;
  adminId?: string | null;
  text: string;
  createdAt: string;
}

export interface Report {
  id: string;
  userId: string;
  reporterName?: string;
  title: string;
  category: string;
  description: string;
  location: string;
  region: string;
  urgency: UrgencyLevel;
  photo: string;
  photos?: ReportPhotoItem[];
  createdAt: string;
  verificationStatus: VerificationStatus;
  handlingStatus: HandlingStatus | null;
  rejectionReason: string | null;
  adminResponses: string[];
  adminResponseItems?: AdminResponseItem[];
  date: string;
  image: string;
  imageAlt: string;
  marker: { left: string; top: string };
  latitude?: number | null;
  longitude?: number | null;
  timeline: TimelineEntry[];
}

export interface Filters {
  query: string;
  category: string;
  region: string;
  status: string;
}

export interface CreateReportPayload {
  title: string;
  category: string;
  description: string;
  location: string;
  region: string;
  urgency: string;
  photo: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface UpdateReportPayload {
  title?: string;
  category?: string;
  description?: string;
  location?: string;
  region?: string;
  urgency?: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  initials: string;
  color: string;
  email: string;
  role: string;
  total: number;
  status: string;
}

export interface AdminArticleRecord {
  id: number;
  title: string;
  category: string;
  content?: string;
  date: string;
  status: string;
  image: string;
}

export interface AdminTicketRecord {
  id: string;
  subject: string;
  sender: string;
  initials: string;
  priority: string;
  status: string;
  time: string;
}
