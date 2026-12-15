/**
 * [TODO - PR #7 Anggota 7]: Modal Kirim & Pantau Tiket Bantuan Warga (/api/tickets & /api/tickets/mine).
 */
export function SupportTicketModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/45 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h2 className="text-base font-bold text-slate-900">Tiket Bantuan · PR #7 (Anggota 7)</h2>
        <p className="mt-2 text-xs text-slate-500">
          Formulir pengiriman dan riwayat tiket bantuan warga akan dilengkapi pada PR #7.
        </p>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
