import { useState, type KeyboardEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useMediaSrc } from "@shared/hooks/useMediaSrc";
import { ProductArtwork } from "@features/catalog/products/components/ProductArtwork";

export interface GalleryImage {
  id: string;
  url: string;
}

function Thumb({ url }: { url: string }) {
  const src = useMediaSrc(url);
  return src ? <img src={src} alt="" loading="lazy" /> : null;
}

interface ImageGalleryProps {
  name: string;
  images: readonly GalleryImage[];
  /** Shown when there is no photo at all. */
  fallback?: ReactNode;
}

/** One large photo with previous / next arrows and a thumbnail strip when there is more than one image. */
export function ImageGallery({ name, images, fallback }: ImageGalleryProps) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const count = images.length;
  const current = images[Math.min(index, Math.max(count - 1, 0))];
  const go = (step: number) => setIndex((value) => (value + step + count) % count);

  const onKeyDown = (event: KeyboardEvent) => {
    if (count < 2) return;
    // Arrow keys follow the visual direction: in RTL "right" goes back.
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    if (event.key === "ArrowRight") go(rtl ? -1 : 1);
    if (event.key === "ArrowLeft") go(rtl ? 1 : -1);
  };

  return (
    <div className="pd-gallery" onKeyDown={onKeyDown}>
      <div className="pd-gallery__main" aria-roledescription={count > 1 ? "carousel" : undefined}>
        {current ? (
          <ProductArtwork key={current.id} name={name} media={[{ id: current.id, url: current.url, mediaType: "IMAGE" }]} />
        ) : (
          fallback ?? <ProductArtwork name={name} media={[]} />
        )}
        {count > 1 && (
          <>
            <button type="button" className="pd-gallery__nav pd-gallery__nav--prev" aria-label={t("catalog:gallery.prev")} onClick={() => go(-1)}>
              <span aria-hidden="true">›</span>
            </button>
            <button type="button" className="pd-gallery__nav pd-gallery__nav--next" aria-label={t("catalog:gallery.next")} onClick={() => go(1)}>
              <span aria-hidden="true">‹</span>
            </button>
            <span className="pd-gallery__count" aria-live="polite">{Math.min(index, count - 1) + 1} / {count}</span>
          </>
        )}
      </div>
      {count > 1 && (
        <ul className="pd-gallery__thumbs">
          {images.map((image, position) => (
            <li key={image.id}>
              <button type="button" className={position === index ? "is-active" : ""} aria-label={t("catalog:gallery.show", { index: position + 1 })} aria-pressed={position === index} onClick={() => setIndex(position)}>
                <Thumb url={image.url} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
