/** Minimal typings for the parts of Leaflet we use. */
export interface LeafletMouseEvent {
  latlng: { lat: number; lng: number };
}
export interface LeafletMap {
  setView(center: [number, number], zoom: number): LeafletMap;
  panTo(center: [number, number]): LeafletMap;
  on(event: string, handler: (event: LeafletMouseEvent) => void): LeafletMap;
  remove(): void;
  invalidateSize(): void;
}
export interface LeafletLayer {
  addTo(map: LeafletMap): LeafletLayer;
  bindTooltip(text: string, options?: Record<string, unknown>): LeafletLayer;
  on(event: string, handler: (event: LeafletMouseEvent) => void): LeafletLayer;
  setLatLng(latlng: [number, number]): LeafletLayer;
  setStyle(style: Record<string, unknown>): LeafletLayer;
  remove(): void;
}
export interface LeafletStatic {
  map(element: HTMLElement, options?: Record<string, unknown>): LeafletMap;
  tileLayer(url: string, options?: Record<string, unknown>): LeafletLayer;
  circleMarker(latlng: [number, number], options?: Record<string, unknown>): LeafletLayer;
}

declare global {
  interface Window {
    L?: LeafletStatic;
  }
}

const VERSION = "1.9.4";
const BASE = `https://cdnjs.cloudflare.com/ajax/libs/leaflet/${VERSION}`;
let pending: Promise<LeafletStatic> | null = null;

/** Loads Leaflet (CSS + JS) from a CDN on first use, so it costs nothing until a map is opened. */
export function loadLeaflet(): Promise<LeafletStatic> {
  if (window.L) return Promise.resolve(window.L);
  pending ??= new Promise<LeafletStatic>((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = `${BASE}/leaflet.min.css`;
    document.head.appendChild(css);

    const script = document.createElement("script");
    script.src = `${BASE}/leaflet.min.js`;
    script.async = true;
    script.onload = () => (window.L ? resolve(window.L) : reject(new Error("Leaflet failed to initialise")));
    script.onerror = () => {
      pending = null; // allow a retry
      reject(new Error("Leaflet could not be loaded"));
    };
    document.head.appendChild(script);
  });
  return pending;
}
