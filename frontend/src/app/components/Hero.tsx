import { AppIcon } from "./AppIcon";
import { Button } from "./Button";

export function Hero({ onCreateClick, onExploreClick }: { onCreateClick: () => void; onExploreClick: () => void }) {
  return (
    <section className="hero">
      <div className="hero-content">
        <span className="eyebrow">
          <AppIcon name="lucide:waves" size={16} />
          Platform partisipasi masyarakat
        </span>
        <h1>Laporkan Masalah Air dan Sanitasi di Sekitarmu</h1>
        <p>
          Bantu wujudkan lingkungan yang lebih sehat dengan melaporkan permasalahan air dan sanitasi. Pantau informasi
          laporan melalui satu platform.
        </p>
        <div className="hero-actions">
          <Button icon="lucide:plus" onClick={onCreateClick}>
            Buat Laporan
          </Button>
          <Button variant="outline" icon="lucide:compass" onClick={onExploreClick}>
            Jelajahi Laporan
          </Button>
        </div>
        <small>
          <AppIcon name="lucide:heart-handshake" size={16} />
          Bersama menjaga air, menjaga masa depan.
        </small>
      </div>
      <div className="hero-visual">
        <img
          src="https://images.unsplash.com/photo-1718073700972-0235c5538fc8?auto=format&fit=crop&w=1400&q=85"
          alt="Sungai jernih yang mengalir melalui hutan hijau di Indonesia"
        />
        <div className="hero-float">
          <span>
            <AppIcon name="lucide:droplets" size={20} />
          </span>
          <div>
            <strong>Air adalah tanggung jawab bersama</strong>
            <small>Laporkan dengan informasi yang jelas</small>
          </div>
        </div>
      </div>
    </section>
  );
}
