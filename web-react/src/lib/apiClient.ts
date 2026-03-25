import { api } from "./axios";
import type { PagedResponse } from "@/shared/types/pagination";

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
  error: null;
  correlationId: string | null;
  timestamp: string;
};

export type ApiErrorResponse = {
  success: false;
  data: null;
  error: {
    message: string;
    details?: unknown;
  };
  correlationId: string;
  timestamp?: string;
};

export type ApiResponseEnvelope<T> = ApiSuccessResponse<T> | ApiErrorResponse;

function isApiEnvelope<T>(value: unknown): value is ApiResponseEnvelope<T> {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return "success" in candidate && "data" in candidate && "correlationId" in candidate;
}

export function unwrapApiEnvelope<T>(payload: ApiResponseEnvelope<T> | T): T {
  if (!isApiEnvelope<T>(payload)) {
    return payload as T;
  }

  if (!payload.success) {
    throw new Error(payload.error.message);
  }

  return payload.data;
}

export const apiClient = {
  async get<T>(url: string, params?: unknown): Promise<T> {
    const { data } = await api.get<ApiResponseEnvelope<T>>(url, { params });
    return unwrapApiEnvelope(data);
  },

  async getPaged<T>(url: string, params?: unknown): Promise<PagedResponse<T>> {
    const { data } = await api.get<ApiResponseEnvelope<PagedResponse<T>>>(url, { params });
    return unwrapApiEnvelope(data);
  },

  async getById<T>(url: string): Promise<T> {
    const { data } = await api.get<ApiResponseEnvelope<T>>(url);
    return unwrapApiEnvelope(data);
  },

  async post<TInput, TOutput>(url: string, payload: TInput): Promise<TOutput> {
    const { data } = await api.post<ApiResponseEnvelope<TOutput>>(url, payload);
    return unwrapApiEnvelope(data);
  },

  async put<TInput, TOutput>(url: string, payload: TInput): Promise<TOutput> {
    const { data } = await api.put<ApiResponseEnvelope<TOutput>>(url, payload);
    return unwrapApiEnvelope(data);
  },

  async patch<TInput, TOutput>(url: string, payload: TInput): Promise<TOutput> {
    const { data } = await api.patch<ApiResponseEnvelope<TOutput>>(url, payload);
    return unwrapApiEnvelope(data);
  },

  async remove<T>(url: string): Promise<T> {
    const { data } = await api.delete<ApiResponseEnvelope<T>>(url);
    return unwrapApiEnvelope(data);
  },
};
