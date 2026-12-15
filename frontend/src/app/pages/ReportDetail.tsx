/**
 * [TODO - PR #6 Brillyan]: Halaman Detail Laporan Publik + Timeline + Peta Lokasi.
 */
import { useNavigate, useParams } from "react-router";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";

export function ReportDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  return (
    <div className="app">
      <Header />
      <main className="section" style={{ paddingBlock: 72, textAlign: "center" }}>
        <span className="eyebrow">Detail Publik · PR #6 (Brillyan)</span>
        <h1>Detail Laporan {id}</h1>
        <p style={{ color: "var(--muted)", margin: "12px auto 24px" }}>
          Halaman detail laporan publik lengkap akan dilengkapi pada PR #6.
        </p>
        <Button variant="outline" onClick={() => navigate("/laporan-publik")}>
          Kembali ke Laporan Publik
        </Button>
      </main>
      <Footer />
    </div>
  );
}
