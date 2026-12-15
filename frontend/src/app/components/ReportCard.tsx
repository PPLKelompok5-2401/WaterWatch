import { Report } from "../types/waterwatch";
import { AppIcon } from "./AppIcon";
import { StatusBadge } from "./StatusBadge";

export function ReportCard({ report, onOpen }: { report: Report; onOpen: (report: Report) => void }) {
  return (
    <article
      className="report-card"
      role="button"
      tabIndex={0}
      onClick={() => onOpen(report)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onOpen(report);
      }}
    >
      <div className="report-image">
        <img src={report.image} alt={report.imageAlt} loading="lazy" />
      </div>
      <div className="report-card-body">
        <div className="report-card-top">
          <span className="category-badge">{report.category}</span>
          {report.handlingStatus && <StatusBadge status={report.handlingStatus} />}
        </div>
        <h3>{report.title}</h3>
        <div className="report-meta">
          <span>
            <AppIcon name="lucide:map-pin" size={16} />
            {report.location}
          </span>
          <span>
            <AppIcon name="lucide:calendar-days" size={16} />
            {report.date}
          </span>
        </div>
        <button className="card-link">
          Lihat Detail <AppIcon name="lucide:arrow-up-right" size={16} />
        </button>
      </div>
    </article>
  );
}
