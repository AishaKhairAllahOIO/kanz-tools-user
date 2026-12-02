import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import './leafletSetup';

export type LatLng = { lat: number; lng: number };

const DAMASCUS: LatLng = { lat: 33.5138, lng: 36.2765 };

function ClickHandler({ onChange }: { onChange: (v: LatLng) => void }) {
  useMapEvents({
    click: (e) => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }),
  });
  return null;
}

function Recenter({ value }: { value: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (value) map.setView(value, Math.max(map.getZoom(), 15));
  }, [value, map]);
  return null;
}

interface Props {
  value: LatLng | null;
  onChange: (v: LatLng) => void;
}

export function LocationPicker({ value, onChange }: Props) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const locateMe = () =>
    navigator.geolocation.getCurrentPosition((p) =>
      onChange({ lat: p.coords.latitude, lng: p.coords.longitude })
    );

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=ar&q=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      if (data[0]) onChange({ lat: +data[0].lat, lng: +data[0].lon });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), search())}
          placeholder="ابحث عن عنوان أو منطقة"
          className="flex-1 rounded-lg border px-3 py-2"
        />
        <button type="button" onClick={search} disabled={loading}>
          بحث
        </button>
        <button type="button" onClick={locateMe}>
          موقعي
        </button>
      </div>

      <div dir="ltr" className="overflow-hidden rounded-xl">
        <MapContainer center={value ?? DAMASCUS} zoom={13} style={{ height: 320 }}>
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onChange={onChange} />
          <Recenter value={value} />
          {value && (
            <Marker
              position={value}
              draggable
              eventHandlers={{
                dragend: (e) => {
                  const p = e.target.getLatLng();
                  onChange({ lat: p.lat, lng: p.lng });
                },
              }}
            />
          )}
        </MapContainer>
      </div>
    </div>
  );
}