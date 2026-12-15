import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import {
  JABODETABEK_BOUNDS,
  JABODETABEK_CENTER,
  JABODETABEK_MAX_ZOOM,
  JABODETABEK_MIN_ZOOM,
  getRegionGeo,
  isInsideJabodetabek,
} from "../data/jabodetabek";
import { AppIcon } from "./AppIcon";

function createPickerIcon() {
  return L.divIcon({
    className: "ww-leaflet-pin",
    html: `<div class="ww-pin-dot ww-pin-picker"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
}

export function LocationPickerMap({
  region,
  latitude,
  longitude,
  onChange,
}: {
  region: string;
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [geoWarning, setGeoWarning] = useState("");
  const [locating, setLocating] = useState(false);

  // Inisialisasi Leaflet Picker yang terkunci di Jabodetabek
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const bounds = L.latLngBounds(JABODETABEK_BOUNDS[0], JABODETABEK_BOUNDS[1]);
    const initialCenter: [number, number] =
      latitude !== null && longitude !== null && isInsideJabodetabek(latitude, longitude)
        ? [latitude, longitude]
        : region
          ? [getRegionGeo(region).lat, getRegionGeo(region).lng]
          : JABODETABEK_CENTER;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: region ? 13 : 11,
      minZoom: JABODETABEK_MIN_ZOOM,
      maxZoom: JABODETABEK_MAX_ZOOM,
      maxBounds: bounds,
      maxBoundsViscosity: 0.9,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap · Jabodetabek",
      maxZoom: JABODETABEK_MAX_ZOOM,
    }).addTo(map);

    L.rectangle(bounds, {
      color: "#0284c7",
      weight: 1.5,
      dashArray: "5 5",
      fillOpacity: 0.02,
      interactive: false,
    }).addTo(map);

    const placePin = (lat: number, lng: number) => {
      if (!isInsideJabodetabek(lat, lng)) {
        setGeoWarning("Titik yang dipilih berada di luar batas Jabodetabek. Silakan pilih area Jabodetabek.");
        return;
      }
      setGeoWarning("");
      const fixedLat = Number(lat.toFixed(6));
      const fixedLng = Number(lng.toFixed(6));

      if (!markerRef.current) {
        const m = L.marker([fixedLat, fixedLng], {
          icon: createPickerIcon(),
          draggable: true,
        }).addTo(map);
        m.on("dragend", () => {
          const pos = m.getLatLng();
          if (isInsideJabodetabek(pos.lat, pos.lng)) {
            setGeoWarning("");
            onChangeRef.current(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
          } else {
            setGeoWarning("Pin harus berada di dalam wilayah Jabodetabek.");
            m.setLatLng([fixedLat, fixedLng]);
          }
        });
        markerRef.current = m;
      } else {
        markerRef.current.setLatLng([fixedLat, fixedLng]);
      }
      onChangeRef.current(fixedLat, fixedLng);
    };

    if (latitude !== null && longitude !== null && isInsideJabodetabek(latitude, longitude)) {
      placePin(latitude, longitude);
    }

    map.on("click", (e: L.LeafletMouseEvent) => {
      placePin(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;
    window.setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Geser peta otomatis saat pengguna memilih dropdown Wilayah Jabodetabek
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !region) return;
    const geo = getRegionGeo(region);
    map.flyTo([geo.lat, geo.lng], geo.zoom, { duration: 0.5 });

    if (latitude === null || longitude === null) {
      if (!markerRef.current) {
        const m = L.marker([geo.lat, geo.lng], {
          icon: createPickerIcon(),
          draggable: true,
        }).addTo(map);
        m.on("dragend", () => {
          const pos = m.getLatLng();
          if (isInsideJabodetabek(pos.lat, pos.lng)) {
            setGeoWarning("");
            onChangeRef.current(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
          } else {
            setGeoWarning("Pin harus berada di dalam wilayah Jabodetabek.");
          }
        });
        markerRef.current = m;
      } else {
        markerRef.current.setLatLng([geo.lat, geo.lng]);
      }
      onChangeRef.current(geo.lat, geo.lng);
    }
  }, [region]);

  // Sinkronkan posisi pin jika prop lat/lng berubah dari luar
  useEffect(() => {
    if (
      mapRef.current &&
      markerRef.current &&
      latitude !== null &&
      longitude !== null &&
      isInsideJabodetabek(latitude, longitude)
    ) {
      markerRef.current.setLatLng([latitude, longitude]);
    }
  }, [latitude, longitude]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoWarning("Browser tidak mendukung deteksi GPS.");
      return;
    }
    setLocating(true);
    setGeoWarning("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude: lat, longitude: lng } = pos.coords;
        if (!isInsideJabodetabek(lat, lng)) {
          setGeoWarning(
            "Lokasi GPS Anda saat ini terdeteksi di luar cakupan Jabodetabek. Silakan klik titik lokasi di peta Jabodetabek."
          );
          return;
        }
        const fixedLat = Number(lat.toFixed(6));
        const fixedLng = Number(lng.toFixed(6));
        const map = mapRef.current;
        if (map) {
          map.flyTo([fixedLat, fixedLng], 15, { duration: 0.6 });
          if (!markerRef.current) {
            markerRef.current = L.marker([fixedLat, fixedLng], {
              icon: createPickerIcon(),
              draggable: true,
            }).addTo(map);
          } else {
            markerRef.current.setLatLng([fixedLat, fixedLng]);
          }
        }
        onChange(fixedLat, fixedLng);
      },
      () => {
        setLocating(false);
        setGeoWarning("Gagal mengakses lokasi GPS. Silakan klik langsung titik kejadian pada peta.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="location-picker-box">
      <div className="location-picker-header">
        <div>
          <strong style={{ fontSize: 12, color: "#0f172a" }}>Titik Lokasi pada Peta Jabodetabek</strong>
          <p style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
            Klik atau geser pin di peta untuk menandai titik kejadian di wilayah Jabodetabek.
          </p>
        </div>
        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={locating}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-50"
        >
          <AppIcon name="lucide:crosshair" size={14} />
          {locating ? "Mendeteksi..." : "Deteksi Lokasi GPS"}
        </button>
      </div>

      <div className="location-picker-map">
        <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
      </div>

      <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span style={{ fontSize: 11, color: "#475569", fontWeight: 600 }}>
          {latitude !== null && longitude !== null
            ? `Koordinat dipilih: ${latitude.toFixed(5)}, ${longitude.toFixed(5)} (Jabodetabek)`
            : "Belum ada titik dipilih — pilih Wilayah atau klik pada peta."}
        </span>
      </div>

      {geoWarning && (
        <p style={{ marginTop: 6, fontSize: 11, color: "#dc2626", fontWeight: 600 }}>{geoWarning}</p>
      )}
    </div>
  );
}
