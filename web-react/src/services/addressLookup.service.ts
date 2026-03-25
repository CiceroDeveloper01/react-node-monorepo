import { apiClient } from "@/lib/apiClient";
import type {
  AddressLookupItem,
  AddressLookupSearchInput,
} from "@/features/address-lookup/types";
import type { AddressLookupServiceContract } from "./contracts";

export const addressLookupService: AddressLookupServiceContract = {
  search(params: AddressLookupSearchInput) {
    return apiClient.get<AddressLookupItem[]>("/v1/address-lookup/search", params);
  },
};
