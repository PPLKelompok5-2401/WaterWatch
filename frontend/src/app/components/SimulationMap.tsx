import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { Report } from "../types/waterwatch";
import {
  JABODETABEK_BOUNDS,
  JABODETABEK_CENTER,
  JABODETABEK_DEFAULT_ZOOM,
  JABODETABEK_MAX_ZOOM,
  JABODETABEK_MIN_ZOOM,
  JABODETABEK_REGIONS,
  getRegionGeo,
  getReportCoordinates,
} from "../data/jabodetabek";
import { AppIcon } from "./AppIcon";

function createStatusPinIcon(status?: string | null) {
  const tone =
    status === "Selesai"
      ? "ww-pin-selesai"
      : status === "Sedang Ditangani"
        ? "ww-pin-sedang"
        : "ww-pin-belum";

  return L.divIcon({
    className: "ww-leaflet-pin",
    html: `<div class="ww-pin-dot ${tone}"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function JabodetabekMap({
  reports,
  onOpen,
}: {
  reports: Report[];
  onOpen: (report: Report) => void;
}) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;

  const [activeRegion, setActiveRegion] = useState<string>("Semua Jabodetabek");
  const [currentZoom, setCurrentZoom] = useState<number>(JABODETABEK_DEFAULT_ZOOM);

  const visibleReports = useMemo(() => {
    if (activeRegion === "Semua Jabodetabek") return reports;
    return reports.filter((r) => r.region.toLowerCase() === activeRegion.toLowerCase());
  }, [reports, activeRegion]);

  // Inisialisasi Leaflet Map yang dikunci khusus untuk wilayah Jabodetabek
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const bounds = L.latLngBounds(JABODETABEK_BOUNDS[0], JABODETABEK_BOUNDS[1]);
    const map = L.map(mapContainerRef.current, {
      center: JABODETABEK_CENTER,
      zoom: JABODETABEK_DEFAULT_ZOOM,
      minZoom: JABODETABEK_MIN_ZOOM,
      maxZoom: JABODETABEK_MAX_ZOOM,
      maxBounds: bounds,
      maxBoundsViscosity: 0.9,
      zoomControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors · Jabodetabek",
      maxZoom: JABODETABEK_MAX_ZOOM,
    }).addTo(map);

    // Garis batas tipis area cakupan Jabodetabek
    L.rectangle(bounds, {
      color: "#0284c7",
      weight: 1.5,
      dashArray: "6 6",
      fillOpacity: 0.02,
      interactive: false,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    map.on("zoomend", () => {
      setCurrentZoom(map.getZoom());
    });

    // Pastikan ukuran peta selalu akurat setelah render layout
    window.setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Sinkronisasi marker setiap kali daftar laporan / filter wilayah berubah
  useEffect(() => {
    const layerGroup = markersLayerRef.current;
    if (!layerGroup) return;
    layerGroup.clearLayers();

    visibleReports.forEach((report) => {
      const [lat, lng] = getReportCoordinates(report);
      const marker = L.marker([lat, lng], {
        icon: createStatusPinIcon(report.handlingStatus),
      });

      const popupContainer = document.createElement("div");
      popupContainer.className = "ww-popup-card";
      popupContainer.innerHTML = `
        <span class="ww-popup-cat">${escapeHtml(report.category)}</span>
        <p class="ww-popup-title">${escapeHtml(report.title)}</p>
        <p class="ww-popup-loc">${escapeHtml(report.location)} (${lat.toFixed(4)}, ${lng.toFixed(4)})</p>
        <button type="button" class="ww-popup-btn">Lihat Detail &rarr;</button>
      `;

      const btn = popupContainer.querySelector("button");
      if (btn) {
        btn.addEventListener("click", () => {
          onOpenRef.current(report);
        });
      }

      marker.bindPopup(popupContainer, { maxWidth: 260 });
      marker.addTo(layerGroup);
    });
  }, [visibleReports]);

  const handleSelectRegion = (regionName: string) => {
    setActiveRegion(regionName);
    const map = mapInstanceRef.current;
    if (!map) return;

    if (regionName === "Semua Jabodetabek") {
      map.flyTo(JABODETABEK_CENTER, JABODETABEK_DEFAULT_ZOOM, { duration: 0.6 });
    } else {
      const geo = getRegionGeo(regionName);
      map.flyTo([geo.lat, geo.lng], geo.zoom, { duration: 0.6 });
    }
  };

  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut();
  };

  const handleResetView = () => {
    handleSelectRegion("Semua Jabodetabek");
  };

  return (
    <div className="map-card">
      <div className="map-head">
        <div>
          <span className="map-kicker">
            Peta Interaktif Jabodetabek · Zoom {currentZoom}x · {visibleReports.length} titik laporan
          </span>
          <h3>{activeRegion}</h3>
        </div>
        <div className="zoom-controls">
          <button onClick={handleResetView} aria-label="Reset tampilan Jabodetabek" title="Reset Jabodetabek">
            <AppIcon name="lucide:locate-fixed" />
          </button>
          <button
            onClick={handleZoomIn}
            disabled={currentZoom >= JABODETABEK_MAX_ZOOM}
            aria-label="Perbesar peta"
          >
            <AppIcon name="lucide:plus" />
          </button>
          <button
            onClick={handleZoomOut}
            disabled={currentZoom <= JABODETABEK_MIN_ZOOM}
            aria-label="Perkecil peta"
          >
            <AppIcon name="lucide:minus" />
          </button>
        </div>
      </div>

      <div className="jabodetabek-region-chips" role="tablist" aria-label="Pilih wilayah Jabodetabek">
        {["Semua Jabodetabek", ...JABODETABEK_REGIONS.map((r) => r.name)].map((regionName) => (
          <button
            key={regionName}
            type="button"
            onClick={() => handleSelectRegion(regionName)}
            className={`jabodetabek-chip ${activeRegion === regionName ? "active" : ""}`}
          >
            {regionName}
          </button>
        ))}
      </div>

      <div className="jabodetabek-map-wrapper">
        <div ref={mapContainerRef} style={{ width: "100%", height: "100%" }} />
      </div>

      <div className="map-legend">
        <span>
          <i className="green" />
          Selesai
        </span>
        <span>
          <i className="blue" />
          Sedang Ditangani
        </span>
        <span>
          <i className="amber" />
          Belum Ditangani
        </span>
      </div>
      <p className="map-note">
        <AppIcon name="lucide:info" size={14} />
        Peta interaktif OpenStreetMap dikhususkan untuk cakupan wilayah Jabodetabek (Jakarta, Bogor, Depok, Tangerang,
        Bekasi). Klik pin untuk melihat detail laporan.
      </p>
    </div>
  );
}

// Pertahankan nama export SimulationMap agar semua impor yang ada tetap kompatibel 100%
export const SimulationMap = JabodetabekMap;
