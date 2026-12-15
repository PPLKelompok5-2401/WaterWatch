import { apiRequest } from "./apiClient";
import { Report } from "../types/waterwatch";

export const statsService = {
  async fetchStatsFromApi(): Promise<Record<string, any>> {
    return apiRequest<Record<string, any>>("/api/public/stats");
  },

  getPublicStatCards(reports: Report[]) {
    const approved = reports.filter((report) => report.verificationStatus === "Disetujui");
    return [
      { icon: "lucide:files", value: approved.length, label: "Total Laporan Disetujui", note: "Dapat diakses publik", tone: "blue" },
      { icon: "lucide:circle-check-big", value: approved.filter((r) => r.handlingStatus === "Selesai").length, label: "Selesai Ditangani", note: "Penanganan ditutup", tone: "green" },
      { icon: "lucide:loader-circle", value: approved.filter((r) => r.handlingStatus === "Sedang Ditangani").length, label: "Sedang Ditangani", note: "Dalam tindak lanjut", tone: "blue" },
      { icon: "lucide:clock-3", value: approved.filter((r) => r.handlingStatus === "Belum Ditangani").length, label: "Belum Ditangani", note: "Menunggu tindak lanjut", tone: "amber" },
    ];
  },

  getPersonalStatTuples(myReports: Report[]): [string, number, string, string][] {
    return [
      ["lucide:files", myReports.length, "Total Laporan Saya", "blue"],
      ["lucide:clock-3", myReports.filter((r) => r.verificationStatus === "Menunggu Verifikasi").length, "Menunggu Verifikasi", "amber"],
      ["lucide:badge-check", myReports.filter((r) => r.verificationStatus === "Disetujui").length, "Disetujui", "green"],
      ["lucide:circle-x", myReports.filter((r) => r.verificationStatus === "Ditolak").length, "Ditolak", "red"],
    ];
  },
};
