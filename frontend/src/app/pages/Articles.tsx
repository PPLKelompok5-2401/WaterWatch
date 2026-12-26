import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { UserArticlesSection } from "../components/UserArticlesSection";

export function Articles() {
  return (
    <div className="app">
      <Header />
      <main>
        <section className="page-hero">
          <div>
            <span className="eyebrow">Pusat Edukasi WaterWatch</span>
            <h1>Artikel Edukasi Air &amp; Sanitasi</h1>
            <p>
              Kumpulan artikel dan panduan resmi yang diterbitkan oleh Admin WaterWatch untuk membantu masyarakat
              Jabodetabek menjaga kualitas air bersih dan sanitasi lingkungan.
            </p>
          </div>
        </section>
        <section className="section">
          <UserArticlesSection
            showAllLink={false}
            eyebrow="Semua Artikel Terbit"
            heading="Jelajahi Artikel Terbaru"
            description="Gunakan filter kategori atau kotak pencarian untuk menemukan topik air dan sanitasi yang kamu butuhkan."
          />
        </section>
      </main>
      <Footer />
    </div>
  );
}
