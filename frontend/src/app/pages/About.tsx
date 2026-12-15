import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { AppIcon } from "../components/AppIcon";

export function About() {
  const steps = [
    { icon: "lucide:file-plus-2", title: "Laporkan", text: "Masyarakat menyampaikan informasi masalah air atau sanitasi." },
    { icon: "lucide:badge-check", title: "Verifikasi", text: "Informasi ditinjau sebelum dapat diakses pada halaman publik." },
    { icon: "lucide:activity", title: "Pantau", text: "Perkembangan status ditampilkan berdasarkan pembaruan tersedia." },
  ];
  return (
    <div className="app">
      <Header />
      <main>
        <section className="about-hero">
          <div>
            <span className="eyebrow inverse">Tentang WaterWatch</span>
            <h1>Menjaga air dimulai dari informasi yang terlihat</h1>
            <p>
              WaterWatch adalah platform digital untuk membantu masyarakat melaporkan dan memantau permasalahan air
              bersih dan sanitasi.
            </p>
          </div>
          <div className="about-watermark">
            <AppIcon name="lucide:droplets" size={88} />
          </div>
        </section>
        <section className="section about-content">
          <div className="about-copy">
            <span className="eyebrow">Tujuan platform</span>
            <h2>Mendukung akses informasi dan partisipasi masyarakat</h2>
            <p>
              Platform ini mendukung akses informasi laporan yang telah disetujui dan membantu masyarakat mengikuti
              perkembangan status penanganan berdasarkan informasi yang tersedia.
            </p>
          </div>
          <div className="about-values">
            <div>
              <AppIcon name="lucide:eye" />
              <h3>Informasi terbuka</h3>
              <p>Laporan yang telah disetujui dapat dipantau bersama tanpa membuka data pribadi pelapor.</p>
            </div>
            <div>
              <AppIcon name="lucide:users" />
              <h3>Partisipasi warga</h3>
              <p>Masyarakat dapat ikut mengenali dan melaporkan masalah di lingkungan sekitar.</p>
            </div>
          </div>
        </section>
        <section className="section how-it-works">
          <div className="section-heading centered">
            <div>
              <span className="eyebrow">Cara kerja</span>
              <h2>Tiga langkah sederhana</h2>
              <p>Alur informasi dirancang agar mudah dipahami oleh semua orang.</p>
            </div>
          </div>
          <div className="steps-grid">
            {steps.map((step, index) => (
              <article key={step.title}>
                <span className="step-number">0{index + 1}</span>
                <span className="step-icon">
                  <AppIcon name={step.icon} size={26} />
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="section sdg-card">
          <div className="sdg-number">6</div>
          <div>
            <span className="eyebrow">Sustainable Development Goals</span>
            <h2>Clean Water and Sanitation</h2>
            <p>
              WaterWatch mendukung semangat SDG 6 melalui akses informasi dan partisipasi masyarakat. WaterWatch bukan
              pihak yang secara langsung memperbaiki kerusakan atau menjamin penyelesaian masalah.
            </p>
          </div>
          <span className="sdg-icon">
            <AppIcon name="lucide:waves" size={48} />
          </span>
        </section>
      </main>
      <Footer />
    </div>
  );
}
