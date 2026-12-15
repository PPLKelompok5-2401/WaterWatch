/**
 * [TODO - PR #3 Anggota 4]: Komponen Galeri & CRUD Bukti Foto Laporan (Create, Read, Update, Delete).
 */
import { ReportPhotoItem } from "../../types/waterwatch";

export function ReportPhotosManager({
  reportId,
  initialPhotos,
  canEdit: _canEdit,
  onChanged: _onChanged,
}: {
  reportId: string;
  initialPhotos: ReportPhotoItem[];
  canEdit: boolean;
  onChanged: () => void;
}) {
  return (
    <section className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
      <h2 className="text-sm font-bold text-slate-800">
        Bukti Foto Laporan ({initialPhotos.length}) · {reportId}
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Modul CRUD Galeri Foto Pendukung akan dilengkapi pada PR #3 (Anggota 4).
      </p>
    </section>
  );
}
