import { useQuery } from "@tanstack/react-query";
import { fetchPrivateImage } from "../api/media";

interface AuthImageProps {
  mediaId?: string;
  alt?: string;
  className?: string;
  /** Shown while loading and when there is no image. */
  fallback?: React.ReactNode;
}

/** Stored image fetched with the user's token (own pending uploads are private; <img src> cannot send it). */
export function AuthImage({ mediaId, alt = "", className, fallback }: AuthImageProps) {
  const query = useQuery({
    queryKey: ["media", "blob", mediaId],
    queryFn: () => fetchPrivateImage(mediaId as string),
    enabled: Boolean(mediaId),
    staleTime: Infinity,
    gcTime: 10 * 60_000,
    retry: 1,
  });
  if (!query.data) return <>{fallback ?? null}</>;
  return <img className={className} src={query.data} alt={alt} loading="lazy" decoding="async" />;
}
