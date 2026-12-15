import { Report } from "../types/waterwatch";
import { AppIcon } from "./AppIcon";
import { ReportCard } from "./ReportCard";

export function ReportsGrid({
  reports: visibleReports,
  onOpen,
  showCount = true,
}: {
  reports: Report[];
  onOpen: (report: Report) => void;
  showCount?: boolean;
}) {
  if (visibleReports.length === 0)
    return (
      <div className="empty-state">
        <span>
          <AppIcon name="lucide:search-x" size={28} />
        </span>
        <h3>Belum ada laporan terpublikasi</h3>
        <p>Laporan yang telah diverifikasi dan disetujui Admin akan tampil di sini.</p>
      </div>
    );
  return (
    <>
      {showCount && (
        <div className="result-count">
          <strong>{visibleReports.length} laporan ditemukan</strong>
        </div>
      )}
      <div className="reports-grid">
        {visibleReports.map((report) => (
          <ReportCard key={report.id} report={report} onOpen={onOpen} />
        ))}
      </div>
    </>
  );
}
