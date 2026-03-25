import type { AddressLookupServiceContract } from "@/services/contracts";
import type { AddressLookupSearchInput } from "./types";

export const addressLookupApi = {
  search(service: AddressLookupServiceContract, payload: AddressLookupSearchInput) {
    return service.search(payload);
  },
};
