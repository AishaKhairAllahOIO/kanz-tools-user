/**
 * Demo photos bundled with the app (src/assets/images/mock-photos). They stand in for the images the backend serves from
 * /api/v1/media/:id, so mock mode shows real pictures without any server.
 *
 * File naming: <slug>.webp (main) and <slug>-1 … <slug>-4.webp (extra angles), e.g. drill.webp, drill-2.webp.
 */
const files = import.meta.glob("../assets/images/mock-photos/*.webp", { eager: true, import: "default" }) as Record<string, string>;

const bySlug = new Map<string, string>();
for (const [path, url] of Object.entries(files)) {
  const slug = path.split("/").pop()?.replace(/\.webp$/, "");
  if (slug) bySlug.set(slug, url);
}

import { MOCK_MEDIA_PREFIX } from "./mediaPrefix";

export { MOCK_MEDIA_PREFIX };

/** Media id for a photo file, e.g. mockMediaId("drill", 2) → "mock-photo:drill-2". */
export function mockMediaId(slug: string, index = 0): string {
  return `${MOCK_MEDIA_PREFIX}${index === 0 ? slug : `${slug}-${index}`}`;
}

/** URL of a bundled photo from a media id (or undefined when the id is not a mock photo). */
export function mockPhotoUrl(mediaId: string): string | undefined {
  return mediaId.startsWith(MOCK_MEDIA_PREFIX) ? bySlug.get(mediaId.slice(MOCK_MEDIA_PREFIX.length)) : undefined;
}

/** Up to `count` photos of one tool (main + extra angles), ready for CatalogUnit.media. */
export function mockPhotos(slug: string, count = 3): Array<{ id: string; url: string; mediaType: "IMAGE" }> {
  const out: Array<{ id: string; url: string; mediaType: "IMAGE" }> = [];
  for (let index = 0; index <= 4 && out.length < count; index += 1) {
    const id = mockMediaId(slug, index);
    const url = mockPhotoUrl(id);
    if (url) out.push({ id, url, mediaType: "IMAGE" });
  }
  return out;
}
