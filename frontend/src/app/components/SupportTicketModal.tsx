/**
 * ANGGOTA 7: Modal Kirim & Pantau Tiket Bantuan Warga (Terhubung ke POST /api/tickets & GET /api/tickets/mine)
 */
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { AdminTicketRecord } from "../types/waterwatch";
import { timelineResponseService } from "../services/feature8_timelineResponseService";
import { AppIcon } from "./AppIcon";

export function SupportTicketModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, loggedIn } = useAuth();
  const [sender, setSender] = useState(user?.name || "");
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("Sedang");
  const [myTickets, setMyTickets] = useState<AdminTicketRecord[]>([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setSender(user?.name || "");
    setFeedback("");
    setError("");
    if (loggedIn) {
      timelineResponseService
        .getMyTickets()
        .then((data) => setMyTickets(Array.isArray(data) ? data : []))
        .catch(() => setMyTickets([]));
    } else {
      setMyTickets([]);
    }
  }, [open, user, loggedIn]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      setError("Jelaskan kendala atau pertanyaan Anda.");
      return;
    }
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const created = await timelineResponseService.createTicket({
        subject: subject.trim(),
        sender: sender.trim() || user?.name || "Warga",
        priority,
      });
      setSubject("");
      setFeedback(`Tiket bantuan ${created.id} berhasil dikirim ke tim Admin.`);
      if (loggedIn) {
        setMyTickets((prev) => [created, ...prev]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim tiket bantuan.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/45 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Pusat Bantuan & Tiket Kendala</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Sampaikan kendala teknis akun atau pelaporan agar segera ditangani oleh Admin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label="Tutup modal bantuan"
          >
            <AppIcon name="lucide:x" size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {!loggedIn && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">Nama Anda</label>
              <input
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="Masukkan nama Anda"
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700">Kendala / Pertanyaan</label>
            <textarea
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              rows={3}
              placeholder="Contoh: Gagal unggah foto lokasi laporan dari ponsel..."
              className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-blue-400"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Tingkat Prioritas</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-400"
            >
              <option value="Rendah">Rendah</option>
              <option value="Sedang">Sedang</option>
              <option value="Tinggi">Tinggi</option>
            </select>
          </div>
          {feedback && (
            <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
              {feedback}
            </div>
          )}
          {error && (
            <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</div>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Tutup
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {busy ? "Mengirim..." : "Kirim Tiket Bantuan"}
            </button>
          </div>
        </form>

        {loggedIn && myTickets.length > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold text-slate-700">Riwayat Tiket Saya ({myTickets.length})</h3>
            <div className="mt-2 max-h-40 space-y-2 overflow-y-auto">
              {myTickets.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2"
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-[10px] font-bold text-blue-600">
                      {t.id} · {t.time}
                    </div>
                    <div className="truncate text-xs font-medium text-slate-800">{t.subject}</div>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200">
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
