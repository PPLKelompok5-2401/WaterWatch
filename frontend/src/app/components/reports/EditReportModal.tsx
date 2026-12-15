/**
 * ANGGOTA 3 (Fazril): Modal Edit Laporan Warga (Update CRUD Laporan — status Menunggu Verifikasi)
 */
import { FormEvent, useEffect, useState } from "react";
import { Report, UpdateReportPayload } from "../../types/waterwatch";
import { regions } from "../../data/reports";
import { AppIcon } from "../AppIcon";
import { LocationPickerMap } from "../LocationPickerMap";

export function EditReportModal({
  report,
  categories,
  onClose,
  onSave,
}: {
  report: Report | null;
  categories: string[];
  onClose: () => void;
  onSave: (reportId: string, values: UpdateReportPayload) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [region, setRegion] = useState("");
  const [urgency, setUrgency] = useState("Sedang");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!report) return;
    setTitle(report.title);
    setCategory(report.category);
    setDescription(report.description);
    setLocation(report.location);
    setRegion(report.region);
    setUrgency(report.urgency);
    setLatitude(typeof report.latitude === "number" ? report.latitude : null);
    setLongitude(typeof report.longitude === "number" ? report.longitude : null);
    setError("");
  }, [report]);

  if (!report) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !category.trim() || !description.trim() || !location.trim() || !region.trim()) {
      setError("Seluruh kolom wajib diisi.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave(report.id, {
        title: title.trim(),
        category,
        description: description.trim(),
        location: location.trim(),
        region,
        urgency,
        latitude,
        longitude,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan perubahan laporan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/45 p-4">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-bold text-blue-600">{report.id}</span>
            <h2 className="text-lg font-bold text-slate-900">Edit Laporan Saya</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label="Tutup modal"
          >
            <AppIcon name="lucide:x" size={18} />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Judul Laporan</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
              >
                {categories.slice(1).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Wilayah</label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
              >
                {regions.slice(1).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Lokasi Kejadian</label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Tingkat Urgensi</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
              >
                <option value="Rendah">Rendah</option>
                <option value="Sedang">Sedang</option>
                <option value="Tinggi">Tinggi</option>
              </select>
            </div>
          </div>
          <LocationPickerMap
            region={region}
            latitude={latitude}
            longitude={longitude}
            onChange={(lat, lng) => {
              setLatitude(lat);
              setLongitude(lng);
            }}
          />
          <div>
            <label className="block text-xs font-semibold text-slate-700">Deskripsi</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-blue-400"
              required
            />
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}
