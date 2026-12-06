/**
 * Stand-in for ./photos in builds without VITE_USE_MOCK=true (vite.config.ts aliases "@mock/photos" to this file),
 * so the demo photos are never bundled into a real build. Same exports, no images.
 */
import { MOCK_MEDIA_PREFIX } from "./mediaPrefix";

export { MOCK_MEDIA_PREFIX };

export function mockMediaId(slug: string, index = 0): string {
  return `${MOCK_MEDIA_PREFIX}${index === 0 ? slug : `${slug}-${index}`}`;
}

export function mockPhotoUrl(mediaId: string): string | undefined {
  void mediaId;
  return undefined;
}

export function mockPhotos(slug: string, count = 3): Array<{ id: string; url: string; mediaType: "IMAGE" }> {
  void slug;
  void count;
  return [];
}
