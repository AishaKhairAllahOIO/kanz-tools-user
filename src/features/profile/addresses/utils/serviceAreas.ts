export interface ServiceArea {
  city: string;
  name: string;
  lat: number;
  lng: number;
  radiusKm: number;
}

export const CITY_DAMASCUS = "دمشق";
export const CITY_RIF = "ريف دمشق";
export const SERVICE_CITIES = [CITY_DAMASCUS, CITY_RIF] as const;

// Place names are data, not UI copy. They must match delivery_zone_areas (city, area) in the backend seed exactly.
export const SERVICE_AREAS: readonly ServiceArea[] = [
  { city: "دمشق", name: "المزة", lat: 33.5, lng: 36.245, radiusKm: 2.2 },
  { city: "دمشق", name: "كفرسوسة", lat: 33.488, lng: 36.275, radiusKm: 2.2 },
  { city: "دمشق", name: "أبو رمانة", lat: 33.519, lng: 36.28, radiusKm: 2.2 },
  { city: "دمشق", name: "المالكي", lat: 33.5105, lng: 36.2865, radiusKm: 2.2 },
  { city: "دمشق", name: "المهاجرين", lat: 33.527, lng: 36.292, radiusKm: 2.2 },
  { city: "دمشق", name: "الشعلان", lat: 33.517, lng: 36.289, radiusKm: 2.2 },
  { city: "دمشق", name: "الصالحية", lat: 33.52, lng: 36.294, radiusKm: 2.2 },
  { city: "دمشق", name: "ركن الدين", lat: 33.533, lng: 36.311, radiusKm: 2.2 },
  { city: "دمشق", name: "القصاع", lat: 33.517, lng: 36.323, radiusKm: 2.2 },
  { city: "دمشق", name: "باب توما", lat: 33.513, lng: 36.319, radiusKm: 2.2 },
  { city: "دمشق", name: "الميدان", lat: 33.488, lng: 36.295, radiusKm: 2.2 },
  { city: "دمشق", name: "المزرعة", lat: 33.507, lng: 36.297, radiusKm: 2.2 },
  { city: "دمشق", name: "دمر", lat: 33.54, lng: 36.24, radiusKm: 3 },
  { city: "دمشق", name: "القابون", lat: 33.542, lng: 36.335, radiusKm: 3 },
  { city: "دمشق", name: "برزة", lat: 33.556, lng: 36.327, radiusKm: 3 },
  { city: "ريف دمشق", name: "جرمانا", lat: 33.485, lng: 36.348, radiusKm: 4 },
  { city: "ريف دمشق", name: "صحنايا", lat: 33.417, lng: 36.233, radiusKm: 4 },
  { city: "ريف دمشق", name: "داريا", lat: 33.458, lng: 36.238, radiusKm: 4 },
  { city: "ريف دمشق", name: "المعضمية", lat: 33.465, lng: 36.19, radiusKm: 4 },
  { city: "ريف دمشق", name: "جديدة عرطوز", lat: 33.434, lng: 36.196, radiusKm: 4 },
  { city: "ريف دمشق", name: "يلدا", lat: 33.44, lng: 36.319, radiusKm: 4 },
  { city: "ريف دمشق", name: "قدسيا", lat: 33.533, lng: 36.21, radiusKm: 4 },
  { city: "ريف دمشق", name: "الهامة", lat: 33.557, lng: 36.183, radiusKm: 4 },
  { city: "ريف دمشق", name: "التل", lat: 33.603, lng: 36.3, radiusKm: 4 },
  { city: "ريف دمشق", name: "حرستا", lat: 33.558, lng: 36.356, radiusKm: 4 },
  { city: "ريف دمشق", name: "عربين", lat: 33.53, lng: 36.366, radiusKm: 4 },
  { city: "ريف دمشق", name: "سقبا", lat: 33.513, lng: 36.379, radiusKm: 4 },
  { city: "ريف دمشق", name: "دوما", lat: 33.572, lng: 36.402, radiusKm: 5 }
];

export const MAP_CENTER = { lat: 33.51, lng: 36.28 } as const;

export function findServedArea(city: string, area: string): ServiceArea | undefined {
  return SERVICE_AREAS.find((item) => item.city === city.trim() && item.name === area.trim());
}

export function isServedArea(city: string, area: string): boolean {
  return Boolean(findServedArea(city, area));
}

function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad;
  const dLng = (bLng - aLng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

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
  return { area: best, distanceKm: bestKm, covered: bestKm <= best.radiusKm };
}

function normalize(text: string): string {
  return text
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/^(حي|منطقه|مدينه|بلده)\s+/, "")
    .replace(/(^|\s)ال/g, "$1")
    .trim();
}

/** Match place names returned by reverse geocoding against the served areas (within a sane distance of the pin). */
export function matchServedAreaByNames(names: readonly string[], lat: number, lng: number): ServiceArea | undefined {
  const candidates = names.map(normalize).filter((name) => name.length >= 2);
  const near = SERVICE_AREAS.filter((item) => distanceKm(lat, lng, item.lat, item.lng) <= Math.max(item.radiusKm * 2.5, 8));
  return (
    near.find((item) => candidates.includes(normalize(item.name)))
    ?? near.find((item) => candidates.some((name) => name.includes(normalize(item.name))))
  );
}
