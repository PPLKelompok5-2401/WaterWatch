import { apiRequest } from "./apiClient";
import { AdminArticleRecord, Filters, Report } from "../types/waterwatch";

export const publicReportService = {
  async fetchApprovedReports(): Promise<Report[]> {
    return apiRequest<Report[]>("/api/public/reports");
  },

  async fetchPublicReportDetail(reportId: string): Promise<Report> {
    return apiRequest<Report>(`/api/public/reports/${encodeURIComponent(reportId)}`);
  },

  filterApprovedReports(
    reports: Report[],
    filters: Filters,
    defaultCategory = "Semua Kategori",
    defaultRegion = "Semua Wilayah",
    defaultStatus = "Semua Status"
  ): Report[] {
    return reports.filter((report) => {
      const haystack = `${report.title} ${report.location} ${report.description} ${report.category}`.toLowerCase();
      return (
        haystack.includes(filters.query.toLowerCase()) &&
        (filters.category === defaultCategory || report.category === filters.category) &&
        (filters.region === defaultRegion || report.region === filters.region) &&
        (filters.status === defaultStatus || report.handlingStatus === filters.status)
      );
    });
  },

  async fetchArticles(): Promise<AdminArticleRecord[]> {
    return apiRequest<AdminArticleRecord[]>("/api/articles");
  },

  async fetchPublishedArticles(): Promise<AdminArticleRecord[]> {
    const data = await apiRequest<AdminArticleRecord[]>("/api/articles?status=Published");
    return Array.isArray(data)
      ? data.filter((article) => article.status.toLowerCase() === "published")
      : [];
  },

  async fetchArticleDetail(articleId: number): Promise<AdminArticleRecord> {
    return apiRequest<AdminArticleRecord>(`/api/articles/${articleId}`);
  },

  async createArticle(payload: {
    title: string;
    category: string;
    content?: string;
    status?: string;
    image?: string;
  }): Promise<AdminArticleRecord> {
    return apiRequest<AdminArticleRecord>("/api/articles", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateArticle(
    articleId: number,
    payload: { title?: string; category?: string; content?: string; status?: string; image?: string }
  ): Promise<AdminArticleRecord> {
    return apiRequest<AdminArticleRecord>(`/api/articles/${articleId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  async deleteArticle(articleId: number): Promise<void> {
    await apiRequest(`/api/articles/${articleId}`, { method: "DELETE" });
  },
};
