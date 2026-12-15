import { useEffect, useRef } from "react";
import L from "leaflet";
import { Report } from "../types/waterwatch";
import {
  JABODETABEK_BOUNDS,
  JABODETABEK_MAX_ZOOM,
  JABODETABEK_MIN_ZOOM,
  getReportCoordinates,
} from "../data/jabodetabek";
import { AppIcon } from "./AppIcon";

export function ReportLocationMap({ report }: { report: Report }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [lat, lng] = getReportCoordinates(report);

  useEffect(() => {
    if (!containerRef.current) return;
    const bounds = L.latLngBounds(JABODETABEK_BOUNDS[0], JABODETABEK_BOUNDS[1]);
    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 14,
      minZoom: JABODETABEK_MIN_ZOOM,
      maxZoom: JABODETABEK_MAX_ZOOM,
      maxBounds: bounds,
      maxBoundsViscosity: 0.9,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap · Jabodetabek",
      maxZoom: JABODETABEK_MAX_ZOOM,
    }).addTo(map);

    const tone =
      report.handlingStatus === "Selesai"
        ? "ww-pin-selesai"
        : report.handlingStatus === "Sedang Ditangani"
          ? "ww-pin-sedang"
          : "ww-pin-belum";

    const icon = L.divIcon({
      className: "ww-leaflet-pin",
      html: `<div class="ww-pin-dot ${tone}"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28],
    });

    L.marker([lat, lng], { icon })
      .addTo(map)
      .bindPopup(`<strong>${report.title}</strong><br/>${report.location}`);

    window.setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
    };
  }, [lat, lng, report.title, report.location, report.handlingStatus]);

  return (
    <section className="detail-map-section">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0 }}>Peta Lokasi Kejadian (Jabodetabek)</h2>
          <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
            {report.location} · Koordinat {lat.toFixed(5)}, {lng.toFixed(5)}
          </p>
        </div>
        <a
          href={`https://www.google.com/maps?q=${lat},${lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
        >
          <AppIcon name="lucide:external-link" size={14} />
          Buka di Google Maps
        </a>
      </div>
      <div className="detail-map-box">
        <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
      </div>
    </section>
  );
}
