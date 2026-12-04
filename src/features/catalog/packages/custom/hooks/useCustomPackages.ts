import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { customPackagesApi } from "../api/customPackages.api";
import type { CustomPackage, CustomPackageInput } from "../types";

export const customPackagesKeys = {
  all: ["custom-packages"] as const,
  list: () => [...customPackagesKeys.all, "list"] as const,
  detail: (packageId: string) => [...customPackagesKeys.all, "detail", packageId] as const,
};

export const useCustomPackages = (enabled = true) =>
  useQuery({ queryKey: customPackagesKeys.list(), queryFn: customPackagesApi.list, enabled });

export const useCustomPackage = (packageId: string) =>
  useQuery({
    queryKey: customPackagesKeys.detail(packageId),
    queryFn: () => customPackagesApi.get(packageId),
    enabled: Boolean(packageId),
  });

export function useSaveCustomPackage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ existing, input }: { existing?: CustomPackage; input: CustomPackageInput }) =>
      existing ? customPackagesApi.save(existing.id, input, existing.items) : customPackagesApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customPackagesKeys.all }),
  });
}

export function useRemoveCustomPackage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (packageId: string) => customPackagesApi.remove(packageId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customPackagesKeys.all }),
  });
}
