import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import {
  getOptionalBooleanEnv,
  getOptionalCsvEnv,
  getOptionalEnv,
  getRequiredCsvEnv,
} from './env';

function getAllowedOrigins(): string[] {
  const configuredOrigins =
    getOptionalCsvEnv('CORS_ALLOWED_ORIGINS').length > 0
      ? getOptionalCsvEnv('CORS_ALLOWED_ORIGINS')
      : getOptionalCsvEnv('CORS_ORIGINS');

  if (configuredOrigins.length > 0) {
    return configuredOrigins;
  }

  return getRequiredCsvEnv('CORS_ALLOWED_ORIGINS');
}

export function getCorsConfig(): CorsOptions {
  const appEnv = getOptionalEnv('APP_ENV') ?? process.env.NODE_ENV ?? 'local';
  const allowedOrigins = getAllowedOrigins();
  const credentials = getOptionalBooleanEnv('CORS_ALLOW_CREDENTIALS', true);

  return {
    origin(origin, callback) {
      // Allow requests without Origin: Swagger, healthchecks, curl, Postman, server-to-server.
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(
        new Error(
          `CORS origin "${origin}" is not allowed for environment "${appEnv}". ` +
            `Allowed origins: ${allowedOrigins.join(', ')}`,
        ),
        false,
      );
    },
    credentials,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id', 'x-correlation-id', 'traceparent'],
    exposedHeaders: ['x-request-id', 'x-correlation-id', 'x-trace-id'],
  };
}
