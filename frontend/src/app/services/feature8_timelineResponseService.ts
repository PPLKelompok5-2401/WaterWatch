/**
 * Base Timeline & Tickets Service (Tahap 1).
 * [TODO - PR #5 Fadil]: Tambahkan listAdminResponses, addAdminResponse, updateAdminResponse, deleteAdminResponse.
 * [TODO - PR #7 Anggota 7]: Tambahkan getMyTickets, createTicket, deleteTicket.
 */
import { apiRequest } from "./apiClient";
import { AdminTicketRecord, TimelineEntry } from "../types/waterwatch";

export const timelineResponseService = {
  async getReportTimeline(reportId: string): Promise<TimelineEntry[]> {
    return apiRequest<TimelineEntry[]>(`/api/reports/${encodeURIComponent(reportId)}/timeline`);
  },

  async getTickets(): Promise<AdminTicketRecord[]> {
    return apiRequest<AdminTicketRecord[]>("/api/tickets");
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
};
