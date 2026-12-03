import { useEffect, useRef, useState } from "react";
import { loadLeaflet, type LeafletLayer, type LeafletMap } from "../../../shared/lib/loadLeaflet";
import { MAP_CENTER, SERVICE_AREAS } from "../config/serviceAreas";

export interface MapPoint {
  lat: number;
  lng: number;
}

interface Props {
  selected: string;
  pin: MapPoint | null;
  /** Any point tapped on the map. */
  onPick: (point: MapPoint) => void;
  /** One of the labelled served-area markers was tapped. */
  onSelectArea: (name: string) => void;
}

const COLOR = "#ff8800";
const NAVY = "#414066";

/** OpenStreetMap: tap anywhere to drop a pin, or tap a labelled served area. */
export default function AreaMap({ selected, pin, onPick, onSelectArea }: Props) {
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
        const instance = L.map(container.current, { scrollWheelZoom: false }).setView([MAP_CENTER.lat, MAP_CENTER.lng], 13);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(instance);
        instance.on("click", (event) => handlers.current.onPick({ lat: event.latlng.lat, lng: event.latlng.lng }));
        for (const area of SERVICE_AREAS) {
          const marker = L.circleMarker([area.lat, area.lng], {
            radius: 10, weight: 3, color: NAVY, fillColor: "#fff", fillOpacity: 1, bubblingMouseEvents: false,
          })
            .addTo(instance)
            .bindTooltip(area.name, { direction: "top", permanent: true })
            .on("click", () => handlers.current.onSelectArea(area.name));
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  if (failed) return <p className="kt-panel__text">تعذر تحميل الخريطة. اختر المنطقة من القائمة.</p>;
  return <div ref={container} className="area-map" role="application" aria-label="خريطة مناطق التوصيل" />;
}
