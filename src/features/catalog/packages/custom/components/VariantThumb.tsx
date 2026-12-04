import { useMediaSrc } from "@shared/hooks/useMediaSrc";
import { WrenchIcon } from "@shared/components/icons";

export function VariantThumb({ url }: { url?: string }) {
  const src = useMediaSrc(url);
  return (
    <span className="cp-thumb" aria-hidden="true">
      {src ? <img src={src} alt="" draggable={false} /> : <WrenchIcon width={22} height={22} />}
    </span>
  );
}
