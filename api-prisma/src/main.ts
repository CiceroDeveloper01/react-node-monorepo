import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './shared/errors/global-exception.filter';
import { AppLogger } from './shared/logging/logger.service';
import { HttpMetricsInterceptor } from './shared/interceptors/http-metrics.interceptor';
import { AuditService } from './shared/audit/audit.service';
import { getCorsConfig } from './shared/config/cors.config';
import { AuditInterceptor } from './shared/interceptors/audit.interceptor';
import { RequestLoggingInterceptor } from './shared/interceptors/request-logging.interceptor';
import { ResponseEnvelopeInterceptor } from './shared/interceptors/response-envelope.interceptor';
import { startTracing } from '../observability';
import { shutdownTracing } from '../observability/tracing';
import { TracingInterceptor } from '../observability';

async function bootstrap() {
  await startTracing();
  const app = await NestFactory.create(AppModule);

  app.enableShutdownHooks();
  app.enableCors(getCorsConfig());
  app.useLogger(app.get(AppLogger));
  app.useGlobalFilters(new GlobalExceptionFilter(app.get(AppLogger)));
  app.useGlobalInterceptors(
    new TracingInterceptor(),
    new HttpMetricsInterceptor(),
    new RequestLoggingInterceptor(app.get(AppLogger)),
    new ResponseEnvelopeInterceptor(),
    new AuditInterceptor(app.get(AuditService)),
  );
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('API Prisma')
    .setDescription('Documentacao da API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument);

  const shutdown = async () => {
    await shutdownTracing(app.get(AppLogger));
  };

  process.once('SIGINT', () => void shutdown());
  process.once('SIGTERM', () => void shutdown());

  await app.listen(process.env.PORT ? Number(process.env.PORT) : 3000);
}

void bootstrap();
