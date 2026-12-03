/**
 * Areas the delivery team serves. The backend resolves a quote by matching the address `city` and
 * `area` text against its delivery-zone areas (admin-managed, no public endpoint), so addresses must
 * use these exact names. Keep this list in sync with the active zones (seeds/catalog-demo.sql).
 * Coordinates are approximate area centres, used only to draw the map.
 */
export interface ServiceArea {
  name: string;
  lat: number;
  lng: number;
}

export const SERVICE_CITY = "دمشق";

export const SERVICE_AREAS: readonly ServiceArea[] = [
  { name: "المزة", lat: 33.5, lng: 36.245 },
  { name: "كفرسوسة", lat: 33.488, lng: 36.275 },
  { name: "أبو رمانة", lat: 33.519, lng: 36.28 },
  { name: "المالكي", lat: 33.5105, lng: 36.2865 },
  { name: "المهاجرين", lat: 33.527, lng: 36.292 },
];

export const MAP_CENTER = { lat: 33.512, lng: 36.275 } as const;

export function isServedArea(city: string, area: string): boolean {
  return city.trim() === SERVICE_CITY && SERVICE_AREAS.some((item) => item.name === area.trim());
}

/** An address pin farther than this from every served area centre counts as outside delivery. */
export const MAX_COVERAGE_KM = 2.2;

function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad;
  const dLng = (bLng - aLng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** The served area closest to a map point, with its distance and whether it is within coverage. */
export function nearestServedArea(lat: number, lng: number) {
  let best = SERVICE_AREAS[0];
  let bestKm = Infinity;
  for (const item of SERVICE_AREAS) {
    const km = distanceKm(lat, lng, item.lat, item.lng);
    if (km < bestKm) {
      best = item;
      bestKm = km;
    }
  }
  return { area: best, distanceKm: bestKm, covered: bestKm <= MAX_COVERAGE_KM };
}
