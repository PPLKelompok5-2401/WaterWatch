/**
 * [TODO - PR #3 Anggota 4]: Service CRUD Bukti Foto Laporan (/api/reports/{id}/photos).
 */
import { ReportPhotoItem } from "../types/waterwatch";

export const reportPhotoService = {
  validatePhotoFile(_file: File): string | null {
    return null;
  },
  async listPhotos(_reportId: string): Promise<ReportPhotoItem[]> {
    return [];
  },
};
