/**
 * [TODO - PR #6 Brillyan]: Peta Interaktif Leaflet Persebaran Laporan Jabodetabek.
 */
import { Report } from "../types/waterwatch";

export function JabodetabekMap({
  reports,
  onOpen: _onOpen,
}: {
  reports: Report[];
  onOpen: (report: Report) => void;
}) {
  return (
    <div className="map-card">
      <div className="map-head">
        <div>
          <span className="map-kicker">Peta Wilayah · PR #6 (Brillyan)</span>
          <h3>Jabodetabek ({reports.length} laporan)</h3>
        </div>
      </div>
      <div style={{ padding: 32, textAlign: "center", color: "var(--muted)", fontSize: 13 }}>
        Peta interaktif OpenStreetMap Jabodetabek akan dilengkapi pada PR #6 (Brillyan).
      </div>
    </div>
  );
}

export const SimulationMap = JabodetabekMap;
