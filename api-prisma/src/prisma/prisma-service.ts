import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

function readDatabaseUrlFromEnvFile(): string | undefined {
  try {
    const envPath = join(process.cwd(), '.env');
    const raw = readFileSync(envPath, 'utf8');

    for (const line of raw.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#') || !trimmed.startsWith('DATABASE_URL=')) {
        continue;
      }

      const value = trimmed.slice('DATABASE_URL='.length).trim();
      return value.replace(/^['"]|['"]$/g, '');
    }
  } catch {
    return undefined;
  }

  return undefined;
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const connectionString = process.env.DATABASE_URL ?? readDatabaseUrlFromEnvFile();
    if (!connectionString) {
      throw new Error('DATABASE_URL is not defined in environment variables or .env');
    }

    const adapter = new PrismaPg({ connectionString });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
