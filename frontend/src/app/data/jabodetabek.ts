import { Report } from "../types/waterwatch";

export interface RegionGeo {
  name: string;
  lat: number;
  lng: number;
  zoom: number;
}

// Batas geografis ketat Jabodetabek (Jakarta, Bogor, Depok, Tangerang, Bekasi)
export const JABODETABEK_CENTER: [number, number] = [-6.28, 106.82];
export const JABODETABEK_DEFAULT_ZOOM = 10;
export const JABODETABEK_MIN_ZOOM = 10;
export const JABODETABEK_MAX_ZOOM = 18;

export const JABODETABEK_BOUNDS: [[number, number], [number, number]] = [
  [-6.80, 106.35], // Southwest (Kab. Bogor / Tangerang)
  [-5.95, 107.30], // Northeast (Jakarta Utara / Bekasi)
];

export const JABODETABEK_REGIONS: RegionGeo[] = [
  { name: "Jakarta Pusat", lat: -6.1865, lng: 106.8341, zoom: 13 },
  { name: "Jakarta Utara", lat: -6.1384, lng: 106.8640, zoom: 13 },
  { name: "Jakarta Barat", lat: -6.1674, lng: 106.7637, zoom: 13 },
  { name: "Jakarta Selatan", lat: -6.2615, lng: 106.8106, zoom: 13 },
  { name: "Jakarta Timur", lat: -6.2250, lng: 106.9004, zoom: 13 },
  { name: "Bogor", lat: -6.5971, lng: 106.8060, zoom: 12 },
  { name: "Depok", lat: -6.4025, lng: 106.7942, zoom: 13 },
  { name: "Tangerang", lat: -6.1783, lng: 106.6319, zoom: 12 },
  { name: "Bekasi", lat: -6.2383, lng: 106.9756, zoom: 12 },
];

export function isInsideJabodetabek(lat: number, lng: number): boolean {
  return (
    lat >= JABODETABEK_BOUNDS[0][0] &&
    lat <= JABODETABEK_BOUNDS[1][0] &&
    lng >= JABODETABEK_BOUNDS[0][1] &&
    lng <= JABODETABEK_BOUNDS[1][1]
  );
}

export function getRegionGeo(regionName: string): RegionGeo {
  return (
    JABODETABEK_REGIONS.find((r) => r.name.toLowerCase() === regionName.toLowerCase()) || {
      name: "Jabodetabek",
      lat: JABODETABEK_CENTER[0],
      lng: JABODETABEK_CENTER[1],
      zoom: JABODETABEK_DEFAULT_ZOOM,
    }
  );
}

/**
 * Mengambil koordinat laporan (menggunakan lat/lng asli dari database jika ada,
 * atau fallback otomatis ke titik pusat wilayah Jabodetabek dengan sedikit offset deterministik
 * agar beberapa laporan di wilayah sama tetap terlihat terpisah di peta).
 */
export function getReportCoordinates(report: Report): [number, number] {
  if (
    typeof report.latitude === "number" &&
    typeof report.longitude === "number" &&
    !Number.isNaN(report.latitude) &&
    !Number.isNaN(report.longitude) &&
    isInsideJabodetabek(report.latitude, report.longitude)
  ) {
    return [report.latitude, report.longitude];
  }

  const base = getRegionGeo(report.region);
  let hash = 0;
  for (let i = 0; i < report.id.length; i++) {
    hash = (hash * 31 + report.id.charCodeAt(i)) % 997;
  }
  const latOffset = ((hash % 19) - 9) * 0.0022;
  const lngOffset = (((Math.floor(hash / 19)) % 19) - 9) * 0.0022;
  return [Number((base.lat + latOffset).toFixed(6)), Number((base.lng + lngOffset).toFixed(6))];
}
