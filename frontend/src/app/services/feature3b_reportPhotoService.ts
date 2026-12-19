/**
 * ANGGOTA 4: Service CRUD Bukti Foto Laporan (Create, Read, Update, Delete)
 * Terhubung ke report_service.py (Port 5002 via Gateway Port 5000)
 */
import { apiRequest } from "./apiClient";
import { ReportPhotoItem } from "../types/waterwatch";

export const reportPhotoService = {
  validatePhotoFile(file: File): string | null {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return "Gunakan file JPG, PNG, atau WebP.";
    }
    if (file.size > 5 * 1024 * 1024) {
      return "Ukuran foto maksimal 5 MB.";
    }
    return null;
  },

  async listPhotos(reportId: string): Promise<ReportPhotoItem[]> {
    return apiRequest<ReportPhotoItem[]>(`/api/reports/${encodeURIComponent(reportId)}/photos`);
  },

  async addPhoto(reportId: string, file: File, imageAlt?: string): Promise<ReportPhotoItem> {
    const formData = new FormData();
    formData.append("file", file);
    if (imageAlt && imageAlt.trim()) {
      formData.append("image_alt", imageAlt.trim());
    }
    return apiRequest<ReportPhotoItem>(`/api/reports/${encodeURIComponent(reportId)}/photos`, {
      method: "POST",
      body: formData,
    });
  },

  async updatePhoto(
    reportId: string,
    photoId: number,
    payload: { imageAlt?: string; file?: File | null }
  ): Promise<ReportPhotoItem> {
    const formData = new FormData();
    if (payload.imageAlt !== undefined) {
      formData.append("image_alt", payload.imageAlt.trim());
    }
    if (payload.file) {
      formData.append("file", payload.file);
    }
    return apiRequest<ReportPhotoItem>(
      `/api/reports/${encodeURIComponent(reportId)}/photos/${photoId}`,
      {
        method: "PUT",
        body: formData,
      }
    );
  },

  async deletePhoto(reportId: string, photoId: number): Promise<void> {
    await apiRequest(`/api/reports/${encodeURIComponent(reportId)}/photos/${photoId}`, {
      method: "DELETE",
    });
  },
};
