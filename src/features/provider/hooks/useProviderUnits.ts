import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { providerApi } from "../api/provider.api";
import { providerKeys } from "../api/provider.keys";

export function useProviderUnits() {
  return useQuery({
    queryKey: providerKeys.units,
    queryFn: providerApi.listMyUnits,
  });
}

export function useProviderUnit(unitId: string) {
  return useQuery({
    queryKey: providerKeys.unit(unitId),
    queryFn: () => providerApi.getUnit(unitId),
    enabled: Boolean(unitId),
  });
}

export function useRetireOwnerUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (unitId: string) => providerApi.retireMyUnit(unitId),
    onSuccess: async (_result, unitId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: providerKeys.units }),
        queryClient.invalidateQueries({ queryKey: providerKeys.unit(unitId) }),
      ]);
    },
  });
}

