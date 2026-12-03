import { useQuery } from "@tanstack/react-query";
import { accountDataApi } from "../api/accountData.api";

export const useMyOrders = () =>
  useQuery({ queryKey: ["account", "orders"], queryFn: accountDataApi.getMyOrders });

export const useMyUnits = () =>
  useQuery({ queryKey: ["account", "units"], queryFn: accountDataApi.getMyUnits });
