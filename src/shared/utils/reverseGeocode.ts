import { t } from "@shared/i18n";

export interface ReverseGeocodeResult {
  street: string | null;
  places: string[];
}

export async function reverseGeocode(lat: number, lng: number, signal?: AbortSignal): Promise<ReverseGeocodeResult | null> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=ar&lat=${lat}&lon=${lng}`;
  try {
    const response = await fetch(url, { signal, headers: { Accept: "application/json" } });
    if (!response.ok) return null;
    const data = (await response.json()) as { address?: Record<string, string> };
    const a = data.address ?? {};
    const road = a.road ?? a.pedestrian ?? a.footway ?? a.residential;
    const quarter = a.neighbourhood ?? a.quarter ?? a.suburb;
    const text = [road, quarter].filter(Boolean).join(t("common:listSeparator"));
    const places = [a.suburb, a.neighbourhood, a.quarter, a.city_district, a.town, a.village, a.municipality, a.city, a.county]
      .filter((value): value is string => Boolean(value));
    return { street: text ? text.slice(0, 200) : null, places };
  } catch {
    return null;
  }
}
