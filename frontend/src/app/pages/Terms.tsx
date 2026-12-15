import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { AppIcon } from "../components/AppIcon";

export function Terms() {
  return (
    <div className="app">
      <Header />
      <main className="placeholder-page section">
        <span>
          <AppIcon name="lucide:file-text" size={32} />
        </span>
        <h1>Syarat Penggunaan</h1>
        <p>
          Pengguna diharapkan menyampaikan laporan permasalahan air dan sanitasi secara akurat dan bertanggung jawab.
          WaterWatch menyediakan sarana pelaporan dan pemantauan status serta tidak menggantikan pengujian kualitas air
          secara langsung.
        </p>
      </main>
      <Footer />
    </div>
  );
}
