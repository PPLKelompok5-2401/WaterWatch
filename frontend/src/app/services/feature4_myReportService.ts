import { apiRequest } from "./apiClient";
import { Report, VerificationStatus } from "../types/waterwatch";

export const myReportService = {
  async fetchMyReports(): Promise<Report[]> {
    return apiRequest<Report[]>("/api/reports/me");
  },

  async fetchMyReportDetail(reportId: string): Promise<Report> {
    return apiRequest<Report>(`/api/reports/me/${encodeURIComponent(reportId)}`);
  },

  filterMyReports(
    reports: Report[],
    tab: "Semua" | VerificationStatus,
    category: string,
    query: string,
    allCategoriesLabel = "Semua Kategori"
  ): Report[] {
    return reports.filter(
      (report) =>
        (tab === "Semua" || report.verificationStatus === tab) &&
        (category === allCategoriesLabel || report.category === category) &&
        `${report.title} ${report.description}`.toLowerCase().includes(query.toLowerCase())
    );
  },

  canAccessPrivateReport(report: Report, loggedIn: boolean, userId?: string, role?: string): boolean {
    if (!loggedIn || !userId) return false;
    return report.userId === userId || role === "admin";
  },
};
