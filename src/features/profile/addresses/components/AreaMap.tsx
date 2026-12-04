import { useEffect, useRef, useState } from "react";
import { loadLeaflet, type LeafletLayer, type LeafletMap } from "@shared/utils/loadLeaflet";
import { MAP_CENTER, SERVICE_AREAS } from "../utils/serviceAreas";
import { useTranslation } from "react-i18next";

export interface MapPoint {
  lat: number;
  lng: number;
}

interface Props {
  selected: string;
  pin: MapPoint | null;
  onPick: (point: MapPoint) => void;
  onSelectArea: (name: string, city?: string) => void;
}

const COLOR = "#ff8800";
const NAVY = "#414066";

export default function AreaMap({ selected, pin, onPick, onSelectArea }: Props) {
  const { t } = useTranslation();
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef<Map<string, LeafletLayer>>(new Map());
  const pinLayer = useRef<LeafletLayer | null>(null);
  const handlers = useRef({ onPick, onSelectArea });
  const selectedRef = useRef(selected);
  const pinRef = useRef(pin);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    handlers.current = { onPick, onSelectArea };
  }, [onPick, onSelectArea]);

  useEffect(() => {
    let cancelled = false;
    const placed = markers.current;
    void loadLeaflet()
      .then((L) => {
        if (cancelled || !container.current) return;
        const instance = L.map(container.current, { scrollWheelZoom: false }).setView([MAP_CENTER.lat, MAP_CENTER.lng], 11);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(instance);
        instance.on("click", (event) => handlers.current.onPick({ lat: event.latlng.lat, lng: event.latlng.lng }));
        for (const area of SERVICE_AREAS) {
          const marker = L.circleMarker([area.lat, area.lng], {
            radius: 7, weight: 3, color: NAVY, fillColor: "#fff", fillOpacity: 1, bubblingMouseEvents: false,
          })
            .addTo(instance)
            .bindTooltip(area.name, { direction: "top" })
            .on("click", () => handlers.current.onSelectArea(area.name, area.city));
          placed.set(area.name, marker);
        }
        pinLayer.current = L.circleMarker([MAP_CENTER.lat, MAP_CENTER.lng], {
          radius: 8, weight: 4, color: "#fff", fillColor: COLOR, fillOpacity: 1, opacity: 0, interactive: false,
        }).addTo(instance);
        map.current = instance;
        applySelection();
        applyPin();
        window.setTimeout(() => instance.invalidateSize(), 0);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      pinLayer.current = null;
      placed.clear();
    };
  }, []);

  function applySelection() {
    markers.current.forEach((marker, name) =>
      marker.setStyle(name === selectedRef.current ? { color: COLOR, fillColor: COLOR } : { color: NAVY, fillColor: "#fff" }),
    );
  }

  function applyPin() {
    const point = pinRef.current;
    if (!pinLayer.current) return;
    if (!point) {
      pinLayer.current.setStyle({ opacity: 0, fillOpacity: 0 });
      return;
    }
    pinLayer.current.setLatLng([point.lat, point.lng]).setStyle({ opacity: 1, fillOpacity: 1 });
    map.current?.panTo([point.lat, point.lng]);
  }

  useEffect(() => {
    selectedRef.current = selected;
    applySelection();
  }, [selected]);

  useEffect(() => {
    pinRef.current = pin;
    applyPin();
  }, [pin]);

  if (failed) return <p className="kt-panel__text">{t("profile:address.map.loadFailed")}</p>;
  return <div ref={container} className="area-map" role="application" aria-label={t("profile:address.map.label")} />;
}
