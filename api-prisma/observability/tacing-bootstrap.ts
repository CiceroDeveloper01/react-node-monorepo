import path from 'node:path';
import { config as loadEnv } from 'dotenv';
import { startTracing } from './tracing';

loadEnv({
  path: path.resolve(process.cwd(), 'apps/api-prisma/.env'),
});

async function bootstrap() {
  await startTracing();
  require('../apps/api-prisma/src/main');
}

void bootstrap();
