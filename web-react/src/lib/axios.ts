import axios from "axios";
import { toast } from "sonner";
import { env } from "./env";
import { createCorrelationId } from "./correlationId";

export const api = axios.create({
  baseURL: env.API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const headers = config.headers;

  if (!headers["x-correlation-id"]) {
    headers["x-correlation-id"] = createCorrelationId();
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 429) {
      toast.error("Too many requests, try again later");
    }

    return Promise.reject(error);
  },
);
