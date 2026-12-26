import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useReportData } from "../context/ReportDataContext";
import { Header } from "../components/Header";
import { Hero } from "../components/Hero";
import { Stats } from "../components/Stats";
import { ReportsGrid } from "../components/ReportsGrid";
import { SimulationMap } from "../components/SimulationMap";
import { HomeAbout } from "../components/HomeAbout";
import { UserArticlesSection } from "../components/UserArticlesSection";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";
import { AppIcon } from "../components/AppIcon";
import { Report } from "../types/waterwatch";

export function Home() {
  const { loggedIn } = useAuth();
  const { publicReports } = useReportData();
  const navigate = useNavigate();

  const go = (path: string) => {
    if (!loggedIn && path === "/buat-laporan") {
      navigate("/auth", { state: { redirectTo: "/buat-laporan" } });
    } else {
      navigate(path);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openReport = (report: Report) => {
    if (report.verificationStatus !== "Disetujui") return;
    navigate(`/laporan-publik/${encodeURIComponent(report.id)}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app">
      <Header />
      <Hero onCreateClick={() => go("/buat-laporan")} onExploreClick={() => go("/laporan-publik")} />
      <Stats reports={publicReports} />
      <section className="section reports-preview">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Laporan publik</span>
            <h2>Laporan Permasalahan Air dan Sanitasi</h2>
            <p>
              Jelajahi laporan yang telah disetujui untuk membantu masyarakat mengetahui permasalahan air dan sanitasi di
              sekitarnya.
            </p>
          </div>
        </div>
        <ReportsGrid reports={publicReports.slice(0, 4)} onOpen={openReport} showCount={false} />
        <div className="center-action">
          <Button variant="outline" icon="lucide:arrow-right" onClick={() => go("/laporan-publik")}>
            Lihat Semua Laporan
          </Button>
        </div>
      </section>
      <section className="section map-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Persebaran wilayah</span>
            <h2>Peta Persebaran Laporan</h2>
            <p>Lihat persebaran laporan terverifikasi di wilayah Jabodetabek.</p>
          </div>
        </div>
        <div className="map-list-layout">
          <SimulationMap reports={publicReports} onOpen={openReport} />
          <div className="map-side-list">
            <h3>Laporan di sekitar Jabodetabek</h3>
            {publicReports.length === 0 ? (
              <p style={{ color: "var(--muted)", fontSize: 12, paddingBlock: 12 }}>
                Belum ada laporan terverifikasi untuk ditampilkan.
              </p>
            ) : (
              publicReports.slice(0, 3).map((report) => (
                <button key={report.id} onClick={() => openReport(report)}>
                  <span
                    className={`mini-status mini-${(report.handlingStatus || "Belum Ditangani").toLowerCase().replaceAll(" ", "-")}`}
                  />
                  <div>
                    <strong>{report.title}</strong>
                    <small>
                      {report.location} · {report.date}
                    </small>
                  </div>
                  <AppIcon name="lucide:chevron-right" size={18} />
                </button>
              ))
            )}
          </div>
        </div>
      </section>
      <section className="section">
        <UserArticlesSection limit={3} showAllLink />
      </section>
      <HomeAbout onLearnMore={() => go("/tentang")} />
      <Footer />
    </div>
  );
}
