import { useState } from "react";
import { t } from "@shared/i18n";
import { useMediaSrc } from "@shared/hooks/useMediaSrc";
import type { Media } from "../types/product.types";

type ArtworkKind = "drill" | "grinder" | "saw" | "mower" | "scaffold" | "washer";

const ARTWORK_KINDS = ["grinder", "saw", "mower", "scaffold", "washer"] as const;

function getArtworkKind(name: string): ArtworkKind {
  const normalizedName = name.toLowerCase();
  const kind = ARTWORK_KINDS.find((candidate) => {
    const keywords = t(`catalog:artwork.${candidate}`, { returnObjects: true }) as string[];
    return [candidate, ...keywords].some((keyword) => normalizedName.includes(keyword));
  });
  return kind ?? "drill";
}

function ArtworkShape({ kind }: { kind: ArtworkKind }) {
  if (kind === "grinder") {
    return (
      <>
        <circle cx="221" cy="111" r="44" fill="#d8e0e5" stroke="var(--color-secondary-base)" strokeWidth="10" />
        <path d="M92 83 165 49l28 30-73 46z" fill="var(--color-primary-base)" />
        <path d="m122 120-30 47-27-15 28-48zM151 64l24-24 23 23-25 23z" fill="var(--color-secondary-base)" />
        <path d="m198 92 42-8-7 54-39-5z" fill="var(--color-primary-base)" />
      </>
    );
  }
  if (kind === "saw") {
    return (
      <>
        <path d="M66 142h187v22H66z" fill="var(--color-secondary-base)" />
        <circle cx="171" cy="126" r="51" fill="#d8e0e5" stroke="var(--color-secondary-base)" strokeWidth="9" />
        <circle cx="171" cy="126" r="13" fill="var(--color-primary-base)" />
        <path d="M83 108q9-51 64-51h67q34 0 42 36l-43 13-27-16-41 36-49-2z" fill="var(--color-primary-base)" />
        <path d="M87 106h37v48H87z" fill="var(--color-secondary-base)" />
      </>
    );
  }
  if (kind === "mower") {
    return (
      <>
        <path d="M91 96h138l-14 48H98z" fill="var(--color-primary-base)" />
        <path d="m212 102 40-59 13 8-36 71" fill="none" stroke="var(--color-secondary-base)" strokeWidth="10" strokeLinecap="round" />
        <path d="M83 145h160v12H83z" fill="var(--color-secondary-base)" />
        <circle cx="117" cy="164" r="17" fill="var(--color-secondary-base)" />
        <circle cx="212" cy="164" r="17" fill="var(--color-secondary-base)" />
        <path d="M127 105h68" stroke="#fff7e6" strokeWidth="8" strokeLinecap="round" />
      </>
    );
  }
  if (kind === "scaffold") {
    return (
      <>
        <path d="M102 39h13v147h-13zM207 39h13v147h-13z" fill="var(--color-primary-base)" />
        <path d="M91 54h140v11H91zM91 105h140v11H91zM91 157h140v11H91z" fill="var(--color-secondary-base)" />
        <path d="m107 61 108 49-5 10-108-49zM210 61 102 110l5 10 108-49zM107 112l108 45-5 11-108-46zM210 112l-108 45 5 11 108-46z" fill="var(--color-secondary-base)" />
        <path d="M82 187h158" stroke="var(--color-secondary-base)" strokeWidth="9" strokeLinecap="round" />
      </>
    );
  }
  if (kind === "washer") {
    return (
      <>
        <path d="M115 53h86v19h-86zM128 72h60v101h-60z" fill="var(--color-primary-base)" />
        <path d="M136 88h44v42h-44z" fill="#fff7e6" />
        <circle cx="151" cy="146" r="5" fill="var(--color-secondary-base)" />
        <path d="M186 92q55 3 48 48t-37 34" fill="none" stroke="var(--color-secondary-base)" strokeWidth="8" strokeLinecap="round" />
        <path d="m197 168 20 9-16 23-12-5zM128 173h60v13h-60z" fill="var(--color-secondary-base)" />
        <circle cx="140" cy="190" r="9" fill="#d8e0e5" />
        <circle cx="177" cy="190" r="9" fill="#d8e0e5" />
      </>
    );
  }
  return (
    <>
      <path d="M72 77h152q18 0 18 18v39H72z" fill="var(--color-primary-base)" />
      <path d="M102 133h71l-9 49h-47z" fill="var(--color-secondary-base)" />
      <path d="M218 88h48v24h-48z" fill="#d8e0e5" />
      <path d="M263 96h43v8h-43z" fill="var(--color-secondary-base)" />
      <path d="M119 181h47v13h-47z" fill="var(--color-primary-base)" />
      <path d="M85 88h24v13H85z" fill="#fff7e6" />
      <ellipse cx="153" cy="199" rx="87" ry="9" fill="var(--color-secondary-base)" opacity=".12" />
    </>
  );
}

interface ProductArtworkProps {
  name: string;
  media?: Media[];
  className?: string;
}

export function ProductArtwork({ name, media, className = "" }: ProductArtworkProps) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const sourceUrl = media?.find((item) => item.mediaType === "IMAGE" && item.url)?.url;
  const imageUrl = useMediaSrc(sourceUrl);
  const showImage = Boolean(imageUrl && sourceUrl !== failedImageUrl);
  // The drawn tool is only a stand-in for units without a photo: never show it behind or while a photo loads.
  const showShape = !sourceUrl || sourceUrl === failedImageUrl;

  return (
    <div className={`product-artwork ${className}`.trim()}>
      {showShape && (
        <svg
          className="product-artwork-shape"
          viewBox="0 0 320 220"
          role={showImage ? undefined : "img"}
          aria-label={showImage ? undefined : name}
          aria-hidden={showImage}
          focusable="false"
        >
          <ArtworkShape kind={getArtworkKind(name)} />
        </svg>
      )}
      {showImage && imageUrl && (
        <img
          src={imageUrl}
          alt={name}
          onError={() => setFailedImageUrl(sourceUrl ?? null)}
        />
      )}
    </div>
  );
}
