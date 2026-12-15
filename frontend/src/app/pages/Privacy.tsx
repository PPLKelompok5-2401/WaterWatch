import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { AppIcon } from "../components/AppIcon";

export function Privacy() {
  return (
    <div className="app">
      <Header />
      <main className="placeholder-page section">
        <span>
          <AppIcon name="lucide:shield-check" size={32} />
        </span>
        <h1>Kebijakan Privasi</h1>
        <p>
          WaterWatch melindungi informasi pribadi pelapor. Hanya informasi laporan yang telah disetujui Admin yang
          ditampilkan pada halaman publik tanpa menampilkan email maupun data pribadi akun pelapor.
        </p>
      </main>
      <Footer />
    </div>
  );
}
