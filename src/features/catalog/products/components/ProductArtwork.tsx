import { useState } from "react";
import { useMediaSrc } from "@shared/hooks/useMediaSrc";
import type { Media } from "../types/product.types";

interface ProductArtworkProps {
  name: string;
  media?: Media[];
  className?: string;
}

/** Shows the unit's real photo; a plain neutral block (no drawing) only stands in while the unit has no photo (or it fails to load). */
export function ProductArtwork({ name, media, className = "" }: ProductArtworkProps) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const sourceUrl = media?.find((item) => item.mediaType === "IMAGE" && item.url)?.url;
  const imageUrl = useMediaSrc(sourceUrl);
  const showImage = Boolean(imageUrl && sourceUrl !== failedImageUrl);
  const showEmpty = !sourceUrl || sourceUrl === failedImageUrl;

  return (
    <div className={`product-artwork ${className}`.trim()}>
      {showEmpty && (
        <span className="product-artwork-empty" role="img" aria-label={name} />
      )}
      {showImage && imageUrl && (
        <img src={imageUrl} alt={name} onError={() => setFailedImageUrl(sourceUrl ?? null)} />
      )}
    </div>
  );
}
