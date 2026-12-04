import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { providerApi } from "../api/provider.api";
import type { ConditionGrade, CreatePublicationInput } from "../types/provider.types";

export const providerKeys = {
  requests: ["provider", "publication-requests"] as const,
  earnings: ["provider", "earnings"] as const,
  units: ["provider", "units"] as const,
};

export const usePublicationRequests = () =>
  useQuery({ queryKey: providerKeys.requests, queryFn: providerApi.listRequests });

export const useMyUnits = () =>
  useQuery({ queryKey: providerKeys.units, queryFn: providerApi.listMyUnits });

export const useOwnerEarnings = () =>
  useQuery({ queryKey: providerKeys.earnings, queryFn: providerApi.getEarnings });

export function useCreatePublicationRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePublicationInput) => providerApi.createRequest(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: providerKeys.requests }),
  });
}

export function useUpdateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ unitId, ...input }: { unitId: string; title?: string; description?: string; conditionGrade?: ConditionGrade }) =>
      providerApi.updateUnit(unitId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: providerKeys.units }),
  });
}

export function useRetireUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (unitId: string) => providerApi.retireUnit(unitId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: providerKeys.units }),
  });
}

export function useRequestPriceChange() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ unitId, price }: { unitId: string; price: number }) => providerApi.requestPriceChange(unitId, price),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: providerKeys.units }),
  });
}
