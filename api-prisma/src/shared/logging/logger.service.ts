import { Injectable, LoggerService } from '@nestjs/common';
import { appendFile, mkdir } from 'fs/promises';
import { dirname, resolve } from 'path';
import { getActiveTraceContext } from '../../../observability/tracing';
import { RequestContextStore } from '../request-context/request-context.store';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

@Injectable()
export class AppLogger implements LoggerService {
  private logFilePath = resolve(process.cwd(), process.env.APP_LOG_FILE_PATH ?? 'logs/app.log');
  private ensureLogDirectoryPromise: Promise<void> | null = null;

  private base() {
    return {
      service: process.env.SERVICE_NAME ?? 'monorepo-api',
      env: process.env.NODE_ENV ?? 'development',
    };
  }

  private context() {
    const current = RequestContextStore.get();
    const activeTrace = getActiveTraceContext();

    return {
      requestId: current?.requestId,
      correlationId: current?.correlationId,
      traceId: current?.traceId ?? activeTrace.traceId,
      spanId: current?.spanId ?? activeTrace.spanId,
      userId: current?.userId,
      method: current?.method,
      path: current?.path,
    };
  }

  private write(level: LogLevel, message: any, meta?: Record<string, any>) {
    const payload = {
      ts: new Date().toISOString(),
      level,
      msg: typeof message === 'string' ? message : undefined,
      ...this.base(),
      ...this.context(),
      ...(meta ?? {}),
    };

    // stdout/stderr -> Datadog/OpenShift collect automatically
    const line = JSON.stringify(payload);
    if (level === 'error') console.error(line);
    else console.log(line);

    void this.writeToFile(line);
  }

  private ensureLogDirectory(): Promise<void> {
    if (!this.ensureLogDirectoryPromise) {
      this.ensureLogDirectoryPromise = mkdir(dirname(this.logFilePath), {
        recursive: true,
      }).then(() => undefined);
    }

    return this.ensureLogDirectoryPromise;
  }

  private async writeToFile(line: string): Promise<void> {
    try {
      await this.ensureLogDirectory();
      await appendFile(this.logFilePath, `${line}\n`);
    } catch {
      return;
    }
  }

  log(message: any, meta?: Record<string, any>) {
    this.write('info', message, meta);
  }
  error(message: any, meta?: Record<string, any>) {
    this.write('error', message, meta);
  }
  warn(message: any, meta?: Record<string, any>) {
    this.write('warn', message, meta);
  }
  debug(message: any, meta?: Record<string, any>) {
    this.write('debug', message, meta);
  }
}
