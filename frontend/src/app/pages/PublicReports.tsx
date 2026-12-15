/**
 * [TODO - PR #6 Brillyan]: Halaman Eksplorasi Laporan Publik, FilterBar, dan Peta Sebaran Jabodetabek.
 */
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

export function PublicReports() {
  return (
    <div className="app">
      <Header />
      <main className="section" style={{ paddingBlock: 72, textAlign: "center" }}>
        <span className="eyebrow">Laporan Publik · PR #6 (Brillyan)</span>
        <h1>Eksplorasi Laporan Air &amp; Sanitasi Jabodetabek</h1>
        <p style={{ color: "var(--muted)", marginTop: 12 }}>
          Halaman filter laporan publik dan peta interaktif sedang disiapkan pada branch fitur Publik &amp; Artikel.
        </p>
      </main>
      <Footer />
    </div>
  );
}
