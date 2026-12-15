import { apiRequest } from "./apiClient";
import { CreateReportPayload, Report, UpdateReportPayload } from "../types/waterwatch";

export const reportCrudService = {
  validatePhotoFile(file: File): string | null {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return "Gunakan file JPG, PNG, atau WebP.";
    }
    if (file.size > 5 * 1024 * 1024) {
      return "Ukuran foto maksimal 5 MB.";
    }
    return null;
  },

  async uploadStandalonePhoto(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const data = await apiRequest<{ photo_url: string }>("/api/reports/upload-photo", {
      method: "POST",
      body: formData,
    });
    return data.photo_url;
  },

  async createReport(values: CreateReportPayload): Promise<Report> {
    return apiRequest<Report>("/api/reports", {
      method: "POST",
      body: JSON.stringify(values),
    });
  },

  async updateReport(reportId: string, updates: UpdateReportPayload): Promise<Report> {
    return apiRequest<Report>(`/api/reports/${encodeURIComponent(reportId)}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
  },

  async deleteReport(reportId: string): Promise<void> {
    await apiRequest(`/api/reports/${encodeURIComponent(reportId)}`, { method: "DELETE" });
  },
};
