export type ViaCepResult = {
  zipCode: string;
  street: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
};

export type ViaCepAddressSearchResult = {
  zipCode: string;
  street: string;
  complement: string;
  district: string;
  city: string;
  state: string;
};

export interface ViaCepServicePort {
  lookup(zipCode: string): Promise<ViaCepResult | null>;
  searchByAddress(
    state: string,
    city: string,
    street: string,
  ): Promise<ViaCepAddressSearchResult[]>;
}
