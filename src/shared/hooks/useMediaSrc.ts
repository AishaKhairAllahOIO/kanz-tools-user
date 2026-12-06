import { useEffect, useState } from "react";
import { API_ORIGIN } from "@shared/media/media.utils";
import { fetchPrivateImage } from "@shared/media/media.api";

/** `media-id:<uuid>` points at an image that needs the signed-in user's token (owner-only media), loaded through the API client. */
export const PRIVATE_MEDIA_PREFIX = "media-id:";

const blobCache = new Map<string, Promise<string>>();

/**
 * Backend images are served with `Cross-Origin-Resource-Policy: same-origin` (helmet default), so a plain
 * <img src="http://api…/media/:id"> is blocked when the app runs on another origin. A CORS `fetch` is not
 * subject to that header, so API-hosted images are fetched once and shown through a blob URL.
 * Any other URL (bundled assets, external images) is returned untouched.
 */
function loadBlob(url: string): Promise<string> {
  let cached = blobCache.get(url);
  if (!cached) {
    cached = url.startsWith(PRIVATE_MEDIA_PREFIX)
      ? fetchPrivateImage(url.slice(PRIVATE_MEDIA_PREFIX.length))
      : fetch(url, { mode: "cors", credentials: "omit" })
      .then((response) => {
        if (!response.ok) throw new Error(`image ${response.status}`);
        return response.blob();
      })
      .then((blob) => URL.createObjectURL(blob));
    cached.catch(() => blobCache.delete(url));
    blobCache.set(url, cached);
  }
  return cached;
}

export function useMediaSrc(url?: string | null): string | undefined {
  const needsBlob = Boolean(url && (url.startsWith(`${API_ORIGIN}/`) || url.startsWith(PRIVATE_MEDIA_PREFIX)));
  const [loaded, setLoaded] = useState<{ url: string; blob: string } | null>(null);

  useEffect(() => {
    if (!url || !needsBlob) return;
    let active = true;
    loadBlob(url).then((blob) => active && setLoaded({ url, blob })).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [url, needsBlob]);

  if (!url) return undefined;
  if (!needsBlob) return url;
  return loaded?.url === url ? loaded.blob : undefined;
}
