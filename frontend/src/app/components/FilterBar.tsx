import { useState } from "react";
import { Filters } from "../types/waterwatch";
import { regions, statuses } from "../data/reports";
import { useReportData } from "../context/ReportDataContext";
import { AppIcon } from "./AppIcon";
import { Button } from "./Button";

export function FilterBar({
  filters,
  onChange,
  onReset,
  compact = false,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onReset: () => void;
  compact?: boolean;
}) {
  const { categories } = useReportData();
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className={`filter-shell ${compact ? "compact" : ""}`}>
      <div className="filter-main">
        <label className="search-field">
          <span className="sr-only">Cari laporan</span>
          <AppIcon name="lucide:search" />
          <input
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="Cari berdasarkan judul, lokasi, atau kata kunci..."
          />
        </label>
        <button className="mobile-filter-trigger" onClick={() => setMobileOpen(!mobileOpen)}>
          <AppIcon name="lucide:sliders-horizontal" />
          Filter
          <AppIcon name={mobileOpen ? "lucide:chevron-up" : "lucide:chevron-down"} size={16} />
        </button>
      </div>
      <div className={`filter-options ${mobileOpen ? "open" : ""}`}>
        <label>
          <span>Kategori</span>
          <select value={filters.category} onChange={(e) => onChange({ ...filters, category: e.target.value })}>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Wilayah</span>
          <select value={filters.region} onChange={(e) => onChange({ ...filters, region: e.target.value })}>
            {regions.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Status penanganan</span>
          <select value={filters.status} onChange={(e) => onChange({ ...filters, status: e.target.value })}>
            {statuses.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <Button
          variant="light"
          icon="lucide:rotate-ccw"
          onClick={() => {
            onReset();
            setMobileOpen(false);
          }}
        >
          Reset Filter
        </Button>
      </div>
    </div>
  );
}
