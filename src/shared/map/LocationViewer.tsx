import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import './leafletSetup';
import type { LatLng } from './LocationPicker';

interface ViewerProps {
  value: LatLng;
  height?: number;
  showLink?: boolean;
}

export function LocationViewer({ value, height = 200, showLink = true }: ViewerProps) {
  const link = `https://www.google.com/maps/search/?api=1&query=${value.lat},${value.lng}`;

  return (
    <div className="space-y-2">
      <div dir="ltr" className="overflow-hidden rounded-xl">
        <MapContainer
          center={value}
          zoom={15}
          scrollWheelZoom={false}
          dragging={false}
          zoomControl={false}
          style={{ height }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={value} />
        </MapContainer>
      </div>
      {showLink && (
        <a href={link} target="_blank" rel="noreferrer">
          افتح في خرائط غوغل
        </a>
      )}
    </div>
  );

}