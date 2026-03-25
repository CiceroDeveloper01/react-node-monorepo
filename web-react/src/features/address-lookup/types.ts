export type AddressLookupSearchInput = {
  state: string;
  city: string;
  street: string;
};

export type AddressLookupItem = {
  zipCode: string;
  street: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
};
