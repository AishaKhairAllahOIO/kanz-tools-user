import { useQuery } from "@tanstack/react-query";
import { fetchPrivateImage } from "../media/media.api";

interface AuthImageProps {
  mediaId?: string;
  alt?: string;
  className?: string;
  fallback?: React.ReactNode;
}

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
