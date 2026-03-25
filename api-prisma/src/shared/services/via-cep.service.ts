import { Injectable } from '@nestjs/common';
import {
  ViaCepAddressSearchResult,
  ViaCepResult,
  ViaCepServicePort,
} from '../contracts/via-cep-service.port';

@Injectable()
export class ViaCepService implements ViaCepServicePort {
  async lookup(zipCode: string): Promise<ViaCepResult | null> {
    const normalized = zipCode.replace(/\D/g, '');
    if (!/^\d{8}$/.test(normalized)) {
      return null;
    }

    const url = `https://viacep.com.br/ws/${normalized}/json/`;
    const response = await fetch(url);

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as {
      cep?: string;
      logradouro?: string;
      complemento?: string;
      bairro?: string;
      localidade?: string;
      estado?: string;
      uf?: string;
      erro?: boolean;
    };

    if (data.erro) {
      return null;
    }

    return {
      zipCode: data.cep ?? normalized,
      street: data.logradouro ?? '',
      complement: data.complemento ?? '',
      district: data.bairro ?? '',
      city: data.localidade ?? '',
      state: data.estado ?? data.uf ?? '',
    };
  }

  async searchByAddress(
    state: string,
    city: string,
    street: string,
  ): Promise<ViaCepAddressSearchResult[]> {
    const normalizedState = state.trim().toUpperCase();
    const normalizedCity = city.trim();
    const normalizedStreet = street.trim();
    const encodedCity = encodeURIComponent(normalizedCity);
    const encodedStreet = encodeURIComponent(normalizedStreet);
    const url = `https://viacep.com.br/ws/${normalizedState}/${encodedCity}/${encodedStreet}/json/`;

    const response = await fetch(url);
    if (!response.ok) {
      return [];
    }

    const data = (await response.json()) as
      | {
          erro?: boolean;
        }
      | Array<{
          cep?: string;
          logradouro?: string;
          complemento?: string;
          bairro?: string;
          localidade?: string;
          estado?: string;
          uf?: string;
        }>;

    if (!Array.isArray(data)) {
      return [];
    }

    return data.map((item) => ({
      zipCode: item.cep ?? '',
      street: item.logradouro ?? '',
      complement: item.complemento ?? '',
      district: item.bairro ?? '',
      city: item.localidade ?? '',
      state: item.uf ?? item.estado ?? '',
    }));
  }
}
