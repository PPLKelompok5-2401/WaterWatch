import { Report } from "../types/waterwatch";
import { statsService } from "../services/feature6_statsService";
import { AppIcon } from "./AppIcon";

export function Stats({ reports }: { reports: Report[] }) {
  const items = statsService.getPublicStatCards(reports);
  return (
    <section className="stats-section section">
      <div className="stats-grid">
        {items.map((item) => (
          <article className="stat-card" key={item.label}>
            <span className={`stat-icon ${item.tone}`}>
              <AppIcon name={item.icon} size={22} />
            </span>
            <div>
              <strong>{item.value}</strong>
              <h3>{item.label}</h3>
              <p>{item.note}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
