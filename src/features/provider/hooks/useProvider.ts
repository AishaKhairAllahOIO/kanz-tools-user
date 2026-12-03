import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { providerApi, type CreatePublicationInput } from "../api/provider.api";

export const providerKeys = {
  requests: ["provider", "publication-requests"] as const,
  earnings: ["provider", "earnings"] as const,
};

export const usePublicationRequests = () =>
  useQuery({ queryKey: providerKeys.requests, queryFn: providerApi.listRequests });

export const useOwnerEarnings = () =>
  useQuery({ queryKey: providerKeys.earnings, queryFn: providerApi.getEarnings });

export function useCreatePublicationRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePublicationInput) => providerApi.createRequest(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: providerKeys.requests }),
  });
}
