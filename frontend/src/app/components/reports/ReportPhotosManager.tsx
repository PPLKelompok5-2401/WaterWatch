/**
 * ANGGOTA 4: Komponen Galeri & CRUD Bukti Foto Laporan (Create, Read, Update, Delete)
 */
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { ReportPhotoItem } from "../../types/waterwatch";
import { reportPhotoService } from "../../services/feature3b_reportPhotoService";
import { AppIcon } from "../AppIcon";

export function ReportPhotosManager({
  reportId,
  initialPhotos,
  canEdit,
  onChanged,
}: {
  reportId: string;
  initialPhotos: ReportPhotoItem[];
  canEdit: boolean;
  onChanged: () => void;
}) {
  const [photos, setPhotos] = useState<ReportPhotoItem[]>(initialPhotos);
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newAlt, setNewAlt] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editAlt, setEditAlt] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPhotos(initialPhotos);
  }, [initialPhotos]);

  const reloadPhotos = async () => {
    const fresh = await reportPhotoService.listPhotos(reportId);
    setPhotos(fresh);
    onChanged();
  };

  const handleSelectNewFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    if (!f) return;
    const err = reportPhotoService.validatePhotoFile(f);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setNewFile(f);
  };

  const handleAddPhoto = async (e: FormEvent) => {
    e.preventDefault();
    if (!newFile) {
      setError("Pilih file gambar JPG, PNG, atau WebP terlebih dahulu.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await reportPhotoService.addPhoto(reportId, newFile, newAlt);
      setNewFile(null);
      setNewAlt("");
      await reloadPhotos();
      setMessage("Foto bukti baru berhasil ditambahkan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambahkan foto.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async (photoId: number) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await reportPhotoService.updatePhoto(reportId, photoId, {
        imageAlt: editAlt,
        file: editFile,
      });
      setEditingId(null);
      setEditFile(null);
      await reloadPhotos();
      setMessage("Foto laporan berhasil diperbarui.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui foto.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (photoId: number) => {
    if (!window.confirm("Hapus foto bukti ini dari laporan?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await reportPhotoService.deletePhoto(reportId, photoId);
      await reloadPhotos();
      setMessage("Foto laporan berhasil dihapus.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus foto.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <AppIcon name="lucide:images" size={16} />
            Bukti Foto Laporan ({photos.length})
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Kelola dokumentasi foto pendukung untuk memperkuat proses verifikasi.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {photos.map((photo) => (
          <div key={photo.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img src={photo.url} alt={photo.alt} className="h-36 w-full object-cover" />
            <div className="p-3">
              {editingId === photo.id ? (
                <div className="space-y-2">
                  <input
                    value={editAlt}
                    onChange={(e) => setEditAlt(e.target.value)}
                    placeholder="Keterangan foto..."
                    className="h-8 w-full rounded-lg border border-blue-300 px-2.5 text-xs outline-none"
                  />
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={(e) => setEditFile(e.target.files?.[0] || null)}
                    className="block w-full text-[11px] text-slate-500"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditFile(null);
                      }}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSaveEdit(photo.id)}
                      className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="truncate text-xs font-medium text-slate-700">{photo.alt}</p>
                  {canEdit && (
                    <div className="mt-2 flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(photo.id);
                          setEditAlt(photo.alt);
                          setEditFile(null);
                        }}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-blue-700"
                      >
                        Edit / Ganti
                      </button>
                      <button
                        type="button"
                        disabled={busy || photos.length <= 1}
                        onClick={() => handleDelete(photo.id)}
                        className="rounded-lg border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40"
                        title={photos.length <= 1 ? "Minimal 1 foto harus tersisa" : "Hapus foto"}
                      >
                        Hapus
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {canEdit && (
        <form onSubmit={handleAddPhoto} className="mt-4 rounded-xl border border-dashed border-blue-200 bg-white p-3.5">
          <div className="text-xs font-bold text-slate-800">Tambah Foto Bukti Lainnya</div>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleSelectNewFile}
              className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-600"
            />
            <input
              value={newAlt}
              onChange={(e) => setNewAlt(e.target.value)}
              placeholder="Keterangan singkat foto (opsional)"
              className="h-9 rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
            />
            <button
              type="submit"
              disabled={busy || !newFile}
              className="h-9 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Unggah
            </button>
          </div>
        </form>
      )}

      {message && <p className="mt-2.5 text-xs font-medium text-emerald-700">{message}</p>}
      {error && <p className="mt-2.5 text-xs font-medium text-red-600">{error}</p>}
    </section>
  );
}
