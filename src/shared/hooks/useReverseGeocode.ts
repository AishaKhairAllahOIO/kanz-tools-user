import { useEffect, useState } from "react";
import type { LatLng } from "../map";

export type ResolvedAddress = { city: string; area: string; street: string };

type GeoState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "done"; data: ResolvedAddress };

export function useReverseGeocode(point: LatLng | null): GeoState {
  const [state, setState] = useState<GeoState>({ status: "idle" });
  const lat = point?.lat;
  const lng = point?.lng;

  useEffect(() => {
    if (lat == null || lng == null) {
      setState({ status: "idle" });
      return;
    }
    const controller = new AbortController();
    setState({ status: "loading" });

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=ar&lat=${lat}&lon=${lng}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error("reverse geocode failed");
        const json = await res.json();
        const a = json.address ?? {};
        setState({
          status: "done",
          data: {
            city: a.city ?? a.town ?? a.village ?? a.state ?? "",
            area: a.suburb ?? a.neighbourhood ?? a.quarter ?? a.city_district ?? "",
            street: a.road ?? json.name ?? "",
          },
        });
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    }, 600);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [lat, lng]);

  return state;
}