import { useMutation } from "@tanstack/react-query";
import { useServices } from "@/services";
import { addressLookupApi } from "./api";
import type { AddressLookupSearchInput } from "./types";

export function useAddressLookup() {
  const { addressLookupService } = useServices();

  return useMutation({
    mutationFn: (payload: AddressLookupSearchInput) =>
      addressLookupApi.search(addressLookupService, payload),
  });
}
