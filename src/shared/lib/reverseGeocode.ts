/** Street-level description of a map point, from OpenStreetMap's Nominatim (browser-side, best effort). */
export async function reverseGeocodeStreet(lat: number, lng: number, signal?: AbortSignal): Promise<string | null> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=ar&lat=${lat}&lon=${lng}`;
  try {
    const response = await fetch(url, { signal, headers: { Accept: "application/json" } });
    if (!response.ok) return null;
    const data = (await response.json()) as { address?: Record<string, string> };
    const a = data.address ?? {};
    const road = a.road ?? a.pedestrian ?? a.footway ?? a.residential;
    const quarter = a.neighbourhood ?? a.quarter ?? a.suburb;
    const text = [road, quarter].filter(Boolean).join("، ");
    return text ? text.slice(0, 200) : null;
  } catch {
    return null;
  }
}
