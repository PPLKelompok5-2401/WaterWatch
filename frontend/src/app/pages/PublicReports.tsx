import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useReportData } from "../context/ReportDataContext";
import { regions, statuses } from "../data/reports";
import { publicReportService } from "../services/feature5_publicReportService";
import { Filters, Report } from "../types/waterwatch";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { FilterBar } from "../components/FilterBar";
import { ReportCard } from "../components/ReportCard";
import { SimulationMap } from "../components/SimulationMap";
import { Button } from "../components/Button";
import { AppIcon } from "../components/AppIcon";

export function PublicReports() {
  const { publicReports, categories, loadingPublic } = useReportData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [filters, setFilters] = useState<Filters>({
    query: initialQuery,
    category: categories[0] || "Semua Kategori",
    region: regions[0],
    status: statuses[0],
  });
  const [limit, setLimit] = useState(6);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, query: initialQuery }));
    setLimit(6);
  }, [initialQuery]);

  const filtered = useMemo(
    () =>
      publicReportService.filterApprovedReports(
        publicReports,
        filters,
        categories[0] || "Semua Kategori",
        regions[0],
        statuses[0]
      ),
    [publicReports, filters, categories]
  );

  const reset = () => {
    setFilters({ query: "", category: categories[0] || "Semua Kategori", region: regions[0], status: statuses[0] });
    setLimit(6);
  };

  const openReport = (report: Report) => {
    if (report.verificationStatus !== "Disetujui") return;
    navigate(`/laporan-publik/${encodeURIComponent(report.id)}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app">
      <Header />
      <main>
        <section className="page-hero">
          <div>
            <span className="eyebrow">Laporan Publik</span>
            <h1>Temukan informasi masalah air di sekitarmu</h1>
            <p>
              Semua laporan di halaman ini telah melalui proses verifikasi dan disetujui oleh Admin untuk dipublikasikan
              kepada masyarakat.
            </p>
          </div>
          <div className="page-hero-icon">
            <AppIcon name="lucide:map-pinned" size={36} />
          </div>
        </section>
        <section className="section reports-page-section">
          <FilterBar
            filters={filters}
            onChange={(next) => {
              setFilters(next);
              setLimit(6);
            }}
            onReset={reset}
          />
          {loadingPublic ? (
            <div className="empty-state">
              <span>
                <AppIcon name="lucide:loader-circle" size={28} />
              </span>
              <h3>Memuat laporan publik...</h3>
              <p>Mengambil data terbaru dari server WaterWatch.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <span>
                <AppIcon name="lucide:search-x" size={28} />
              </span>
              <h3>Laporan tidak ditemukan</h3>
              <p>Belum ada laporan terpublikasi yang sesuai dengan kata kunci atau filter saat ini.</p>
              <Button icon="lucide:rotate-ccw" onClick={reset}>
                Reset Filter
              </Button>
            </div>
          ) : (
            <>
              <div className="result-count">
                <strong>{filtered.length} laporan ditemukan</strong>
              </div>
              <div className="reports-grid">
                {filtered.slice(0, limit).map((report) => (
                  <ReportCard key={report.id} report={report} onOpen={openReport} />
                ))}
              </div>
              {limit < filtered.length && (
                <div className="center-action">
                  <Button
                    variant="outline"
                    icon="lucide:plus"
                    onClick={() => setLimit(Math.min(limit + 6, filtered.length))}
                  >
                    Muat Lebih Banyak
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
        <section className="section reports-map-block">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Peta laporan</span>
              <h2>Peta Persebaran Laporan</h2>
              <p>Klik marker untuk melihat ringkasan laporan terkait.</p>
            </div>
          </div>
          <SimulationMap reports={publicReports} onOpen={openReport} />
        </section>
      </main>
      <Footer />
    </div>
  );
}
