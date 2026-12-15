import { apiRequest } from "./apiClient";
import { HandlingStatus, Report } from "../types/waterwatch";

export const adminVerificationService = {
  async fetchAllAdminReports(): Promise<Report[]> {
    return apiRequest<Report[]>("/api/admin/reports");
  },

  async approveReport(reportId: string): Promise<Report> {
    return apiRequest<Report>(`/api/admin/reports/${encodeURIComponent(reportId)}/approve`, {
      method: "POST",
    });
  },

  async rejectReport(reportId: string, reason: string): Promise<Report> {
    return apiRequest<Report>(`/api/admin/reports/${encodeURIComponent(reportId)}/reject`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  },

  async updateHandlingStatus(
    reportId: string,
    handlingStatus: HandlingStatus,
    note?: string
  ): Promise<Report> {
    return apiRequest<Report>(
      `/api/admin/reports/${encodeURIComponent(reportId)}/handling-status`,
      {
        method: "PATCH",
        body: JSON.stringify({ handlingStatus, note }),
      }
    );
  },
};
