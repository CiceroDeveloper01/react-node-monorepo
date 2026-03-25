import path from 'node:path';
import { config as loadEnv } from 'dotenv';
import { startTracing } from '../observability/tracing';

loadEnv({
  path: path.resolve(process.cwd(), 'apps/api-prisma/.env'),
});

async function bootstrap() {
  console.log('JWT_SECRET loaded?', !!process.env.JWT_SECRET);

  console.log({
  OTEL_ENABLED: process.env.OTEL_ENABLED,
  OTEL_ENDPOINT: process.env.OTEL_EXPORTER_OTLP_ENDPOINT,
  JWT_SECRET: !!process.env.JWT_SECRET,
});


  await startTracing();

  require('./main');
}

void bootstrap();
