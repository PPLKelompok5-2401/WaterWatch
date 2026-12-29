import { apiRequest } from "./apiClient";
import { AdminResponseItem, AdminTicketRecord, Report, TimelineEntry } from "../types/waterwatch";

export const timelineResponseService = {
  async getReportTimeline(reportId: string): Promise<TimelineEntry[]> {
    return apiRequest<TimelineEntry[]>(`/api/reports/${encodeURIComponent(reportId)}/timeline`);
  },

  // CRUD Tanggapan Admin (Anggota 5)
  async listAdminResponses(reportId: string): Promise<AdminResponseItem[]> {
    return apiRequest<AdminResponseItem[]>(
      `/api/admin/reports/${encodeURIComponent(reportId)}/responses`
    );
  },

  async addAdminResponse(reportId: string, response_text: string): Promise<Report> {
    return apiRequest<Report>(`/api/admin/reports/${encodeURIComponent(reportId)}/responses`, {
      method: "POST",
      body: JSON.stringify({ response_text }),
    });
  },

  async updateAdminResponse(
    reportId: string,
    responseId: number,
    response_text: string
  ): Promise<Report> {
    return apiRequest<Report>(
      `/api/admin/reports/${encodeURIComponent(reportId)}/responses/${responseId}`,
      {
        method: "PUT",
        body: JSON.stringify({ response_text }),
      }
    );
  },

  async deleteAdminResponse(reportId: string, responseId: number): Promise<Report> {
    return apiRequest<Report>(
      `/api/admin/reports/${encodeURIComponent(reportId)}/responses/${responseId}`,
      {
        method: "DELETE",
      }
    );
  },

  // CRUD Tiket Bantuan (Anggota 7)
  async getMyTickets(): Promise<AdminTicketRecord[]> {
    return apiRequest<AdminTicketRecord[]>("/api/tickets/mine");
  },

  async getTickets(): Promise<AdminTicketRecord[]> {
    return apiRequest<AdminTicketRecord[]>("/api/tickets");
  },

  async createTicket(payload: {
    subject: string;
    sender?: string;
    priority?: string;
  }): Promise<AdminTicketRecord> {
    return apiRequest<AdminTicketRecord>("/api/tickets", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateTicket(
    ticketId: string,
    payload: { subject?: string; status?: string; priority?: string }
  ): Promise<AdminTicketRecord> {
    return apiRequest<AdminTicketRecord>(
      `/api/tickets/${encodeURIComponent(ticketId.replace("#", ""))}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    );
  },

  async deleteTicket(ticketId: string): Promise<void> {
    await apiRequest(`/api/tickets/${encodeURIComponent(ticketId.replace("#", ""))}`, {
      method: "DELETE",
    });
  },
};
