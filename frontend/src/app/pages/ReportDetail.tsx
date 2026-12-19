import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useReportData } from "../context/ReportDataContext";
import { publicReportService } from "../services/feature5_publicReportService";
import { Report } from "../types/waterwatch";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { AppIcon } from "../components/AppIcon";
import { StatusBadge } from "../components/StatusBadge";
import { ReportLocationMap } from "../components/ReportLocationMap";

export function ReportDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { publicReports } = useReportData();

  const decodedId = decodeURIComponent(id || "");
  const cached = publicReports.find((r) => r.id === decodedId) || null;
  const [report, setReport] = useState<Report | null>(cached);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    if (cached) {
      setReport(cached);
      setLoading(false);
      return;
    }
    if (!decodedId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    publicReportService
      .fetchPublicReportDetail(decodedId)
      .then((data) => setReport(data))
      .catch(() => setReport(null))
      .finally(() => setLoading(false));
  }, [decodedId, cached]);

  if (loading) {
    return (
      <div className="app">
        <Header />
        <main className="detail-page section">
          <div className="empty-state">
            <h3>Memuat detail laporan...</h3>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="app">
        <Header />
        <main className="detail-page section">
          <button className="back-button" onClick={() => navigate("/laporan-publik")}>
            <AppIcon name="lucide:arrow-left" />
            Kembali ke daftar laporan
          </button>
          <div className="empty-state">
            <h3>Laporan tidak ditemukan</h3>
            <p>Laporan ini tidak tersedia atau belum disetujui untuk publikasi.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="app">
      <Header />
      <main className="detail-page section">
        <button className="back-button" onClick={() => navigate("/laporan-publik")}>
          <AppIcon name="lucide:arrow-left" />
          Kembali ke daftar laporan
        </button>
        <div className="detail-grid">
          <article className="detail-main">
            <div className="detail-image">
              <img src={report.image} alt={report.imageAlt} />
            </div>
            <div className="detail-content">
              <div className="detail-badges">
                <span className="category-badge">{report.category}</span>
                {report.handlingStatus && <StatusBadge status={report.handlingStatus} />}
              </div>
              <h1>{report.title}</h1>
              <div className="detail-meta">
                <span>
                  <AppIcon name="lucide:map-pin" />
                  {report.location}
                </span>
                <span>
                  <AppIcon name="lucide:calendar-days" />
                  {report.date}
                </span>
                <span>
                  <AppIcon name="lucide:hash" />
                  {report.id}
                </span>
              </div>
              <section>
                <h2>Deskripsi laporan</h2>
                <p>{report.description}</p>
              </section>
              <div className="detail-facts">
                <div>
                  <span>Urgensi</span>
                  <strong>{report.urgency}</strong>
                </div>
                <div>
                  <span>Status verifikasi</span>
                  <strong>Disetujui</strong>
                </div>
                <div>
                  <span>Status penanganan</span>
                  {report.handlingStatus && <StatusBadge status={report.handlingStatus} />}
                </div>
              </div>
              <ReportLocationMap report={report} />
              <div className="public-notice">
                <AppIcon name="lucide:shield-check" />
                <p>
                  Informasi status ditampilkan berdasarkan pembaruan yang tersedia pada WaterWatch. Persetujuan
                  publikasi bukan merupakan verifikasi ilmiah atas kondisi air.
                </p>
              </div>
            </div>
          </article>
          <aside className="timeline-card">
            <div className="timeline-head">
              <span>
                <AppIcon name="lucide:history" />
              </span>
              <div>
                <h2>Riwayat Status</h2>
                <p>Pembaruan penanganan laporan</p>
              </div>
            </div>
            <div className="timeline">
              {report.timeline.map((item, index) => (
                <div className="timeline-item" key={`${item.title}-${index}`}>
                  <span className="timeline-dot">
                    {index === report.timeline.length - 1 && <AppIcon name="lucide:check" size={12} />}
                  </span>
                  <div>
                    <small>{item.date}</small>
                    <h3>{item.title}</h3>
                    <p>{item.note}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="follow-up">
              <span>Catatan tindak lanjut</span>
              <p>
                {report.handlingStatus === "Selesai"
                  ? "Penanganan dinyatakan selesai berdasarkan pembaruan terakhir."
                  : "Informasi berikutnya akan ditampilkan setelah pembaruan tersedia."}
              </p>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
