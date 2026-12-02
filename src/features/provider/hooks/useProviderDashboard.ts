import { useQuery } from "@tanstack/react-query";
import { providerApi } from "../api/provider.api";
import { providerKeys } from "../api/provider.keys";

export function usePublicationRequests() {
  return useQuery({
    queryKey: providerKeys.publicationRequests,
    queryFn: providerApi.getMyPublicationRequests,
  });
}

export function usePublicationRequest(requestId: string) {
  return useQuery({
    queryKey: providerKeys.publicationRequest(requestId),
    queryFn: () => providerApi.getMyPublicationRequest(requestId),
    enabled: Boolean(requestId),
  });
}
