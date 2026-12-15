import { AppIcon } from "./AppIcon";
import { Button } from "./Button";

export function HomeAbout({ onLearnMore }: { onLearnMore: () => void }) {
  return (
    <section className="about-strip section">
      <div className="about-illustration">
        <span>
          <AppIcon name="lucide:droplets" size={44} />
        </span>
        <span>
          <AppIcon name="lucide:leaf" size={32} />
        </span>
        <span>
          <AppIcon name="lucide:heart-handshake" size={36} />
        </span>
      </div>
      <div>
        <span className="eyebrow">Tentang WaterWatch</span>
        <h2>Informasi yang lebih terbuka untuk kepedulian yang lebih nyata</h2>
        <p>
          WaterWatch membantu masyarakat melaporkan masalah dan mengikuti perkembangan penanganan berdasarkan informasi
          yang tersedia.
        </p>
        <Button variant="outline" onClick={onLearnMore}>
          Pelajari WaterWatch
        </Button>
      </div>
    </section>
  );
}
