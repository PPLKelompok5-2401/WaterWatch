/**
 * [TODO - PR #6 Brillyan]: Lengkapi halaman Beranda Publik, Statistik, dan Peta Persebaran Jabodetabek.
 */
import { useNavigate } from "react-router";
import { Header } from "../components/Header";
import { Hero } from "../components/Hero";
import { HomeAbout } from "../components/HomeAbout";
import { Footer } from "../components/Footer";
import { useAuth } from "../context/AuthContext";

export function Home() {
  const { loggedIn } = useAuth();
  const navigate = useNavigate();

  const go = (path: string) => {
    if (!loggedIn && path === "/buat-laporan") {
      navigate("/auth", { state: { redirectTo: "/buat-laporan" } });
    } else {
      navigate(path);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app">
      <Header />
      <Hero onCreateClick={() => go("/buat-laporan")} onExploreClick={() => go("/laporan-publik")} />
      <section className="section" style={{ textAlign: "center", paddingBlock: 48 }}>
        <span className="eyebrow">Tahap 1 · Base Skeleton WaterWatch</span>
        <h2>Ringkasan Statistik &amp; Peta Persebaran Jabodetabek</h2>
        <p style={{ color: "var(--muted)", marginTop: 8 }}>
          Bagian statistik publik, preview laporan, dan peta sebaran Jabodetabek akan dilengkapi pada PR #6 (Brillyan).
        </p>
      </section>
      <HomeAbout onLearnMore={() => go("/tentang")} />
      <Footer />
    </div>
  );
}
