import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useReportData } from "../context/ReportDataContext";
import { myReportService } from "../services/feature4_myReportService";
import { statsService } from "../services/feature6_statsService";
import { Report, UpdateReportPayload, VerificationStatus } from "../types/waterwatch";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { AppIcon } from "../components/AppIcon";
import { Button } from "../components/Button";
import { VerificationBadge } from "../components/VerificationBadge";
import { StatusBadge } from "../components/StatusBadge";
import { EditReportModal } from "../components/reports/EditReportModal";
import { SupportTicketModal } from "../components/SupportTicketModal";
import { UserArticlesSection } from "../components/UserArticlesSection";

export function Dashboard() {
  const { loggedIn, authReady, user } = useAuth();
  const { myReports, categories, loadingMy, refreshMyReports, updateReport, deleteReport } = useReportData();
  const navigate = useNavigate();

  const [tab, setTab] = useState<"Semua" | VerificationStatus>("Semua");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(categories[0] || "Semua Kategori");
  const [editingReport, setEditingReport] = useState<Report | null>(null);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);

  useEffect(() => {
    if (authReady && !loggedIn) {
      navigate("/auth", { state: { redirectTo: "/dashboard" } });
    } else if (authReady && loggedIn) {
      refreshMyReports();
    }
  }, [authReady, loggedIn, navigate, refreshMyReports]);

  if (!authReady || !loggedIn) return null;

  const visible = myReportService.filterMyReports(myReports, tab, category, query, categories[0] || "Semua Kategori");
  const stats = statsService.getPersonalStatTuples(myReports);

  const openPrivate = (report: Report) => {
    navigate(`/dashboard/${encodeURIComponent(report.id)}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveEdit = async (reportId: string, values: UpdateReportPayload) => {
    await updateReport(reportId, values);
  };

  const handleDelete = async (report: Report) => {
    if (!window.confirm(`Hapus laporan "${report.title}" (${report.id})?`)) return;
    try {
      await deleteReport(report.id);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Gagal menghapus laporan.");
    }
  };

  return (
    <div className="app">
      <Header />
      <main>
        <section className="dashboard-hero">
          <div>
            <span className="eyebrow">Akun Pelapor · {user?.name}</span>
            <h1>Dashboard Saya</h1>
            <p>Pantau laporan yang kamu kirim dan lihat perkembangan penanganannya.</p>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <Button variant="outline" icon="lucide:life-buoy" onClick={() => setTicketModalOpen(true)}>
              Tiket Bantuan
            </Button>
            <Button icon="lucide:plus" onClick={() => navigate("/buat-laporan")}>
              Buat Laporan Baru
            </Button>
          </div>
        </section>
        <section className="section dashboard-content">
          <div className="personal-stats">
            {stats.map(([icon, value, label, tone]) => (
              <article key={String(label)}>
                <span className={`personal-stat-icon ${tone}`}>
                  <AppIcon name={String(icon)} />
                </span>
                <div>
                  <strong>{value}</strong>
                  <p>{label}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="status-explainer">
            <AppIcon name="lucide:info" />
            <p>
              <strong>Status verifikasi</strong> menunjukkan hasil pemeriksaan Admin. Laporan berstatus{" "}
              <strong>Menunggu Verifikasi</strong> masih dapat diedit atau dihapus sebelum disetujui.
            </p>
          </div>
          <div className="dashboard-list-head">
            <div>
              <h2>Laporan Saya</h2>
              <p>Seluruh laporan yang dikirim melalui akun {user?.email}.</p>
            </div>
          </div>
          <div className="dashboard-tools">
            <div className="verification-tabs">
              {(["Semua", "Menunggu Verifikasi", "Disetujui", "Ditolak"] as const).map((item) => (
                <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>
                  {item}
                </button>
              ))}
            </div>
            <div className="dashboard-filter-row">
              <label className="search-field">
                <AppIcon name="lucide:search" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari laporan saya..."
                />
              </label>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>
          </div>
          {loadingMy ? (
            <div className="empty-state">
              <span>
                <AppIcon name="lucide:loader-circle" size={28} />
              </span>
              <h3>Memuat laporan kamu...</h3>
            </div>
          ) : visible.length === 0 ? (
            <div className="empty-state">
              <span>
                <AppIcon name="lucide:file-plus-2" size={28} />
              </span>
              <h3>Belum ada laporan yang kamu kirim.</h3>
              <p>Mulai berkontribusi dengan melaporkan masalah air atau sanitasi di sekitarmu.</p>
              <Button onClick={() => navigate("/buat-laporan")}>Buat Laporan Pertama</Button>
            </div>
          ) : (
            <div className="private-report-list">
              {visible.map((report) => (
                <article key={report.id} className="private-report-card">
                  <img src={report.image} alt={report.imageAlt} />
                  <div className="private-report-body">
                    <div className="private-report-top">
                      <span>
                        {report.id} · {report.createdAt}
                      </span>
                      <VerificationBadge status={report.verificationStatus} />
                    </div>
                    <h3>{report.title}</h3>
                    <p>
                      <AppIcon name="lucide:map-pin" size={15} />
                      {report.location}
                    </p>
                    <div className="private-report-badges">
                      <span className="category-badge">{report.category}</span>
                      {report.verificationStatus === "Disetujui" && report.handlingStatus && (
                        <StatusBadge status={report.handlingStatus} />
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "stretch" }}>
                    <Button variant="outline" onClick={() => openPrivate(report)}>
                      Lihat Detail
                    </Button>
                    {report.verificationStatus === "Menunggu Verifikasi" && (
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          onClick={() => setEditingReport(report)}
                          className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(report)}
                          className="flex-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          <UserArticlesSection
            limit={3}
            compact
            showAllLink
            eyebrow="Artikel untuk Pelapor"
            heading="Artikel Edukasi Terbaru"
            description="Artikel yang dipublikasikan oleh Admin WaterWatch seputar air bersih dan sanitasi lingkungan."
          />
        </section>
      </main>
      <Footer />

      <EditReportModal
        report={editingReport}
        categories={categories}
        onClose={() => setEditingReport(null)}
        onSave={handleSaveEdit}
      />
      <SupportTicketModal open={ticketModalOpen} onClose={() => setTicketModalOpen(false)} />
    </div>
  );
}
