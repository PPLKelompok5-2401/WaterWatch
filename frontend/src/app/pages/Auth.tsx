/**
 * [TODO - PR #2 Naila]: Implementasi halaman penuh Login & Register JWT WaterWatch.
 * Stub sementara agar Base Skeleton Tahap 1 lolos build TypeScript/Vite tanpa error.
 */
import { useNavigate } from "react-router";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";

export function Auth() {
  const navigate = useNavigate();
  return (
    <div className="app">
      <Header />
      <main className="section" style={{ paddingBlock: 72, textAlign: "center" }}>
        <span className="eyebrow">Modul Autentikasi · PR #2 (Naila)</span>
        <h1>Masuk &amp; Daftar Akun WaterWatch</h1>
        <p style={{ maxWidth: 520, margin: "12px auto 24px", color: "var(--muted)" }}>
          Halaman Login &amp; Register JWT beserta CRUD Pengguna sedang disiapkan pada branch fitur Users.
        </p>
        <Button variant="outline" onClick={() => navigate("/")}>
          Kembali ke Beranda
        </Button>
      </main>
      <Footer />
    </div>
  );
}
