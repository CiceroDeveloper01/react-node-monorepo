import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { AddressLookupModule } from './modules/address-lookup/address-lookup.module';
import { AuthModule } from './modules/auth/auth.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { CustomersModule } from './modules/customers/customers.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { PaymentTermsModule } from './modules/payment-terms/payment-terms.module';
import { ProductsModule } from './modules/products/products.module';
import { SupplierProductsModule } from './modules/supplier-products/supplier-products.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { UsersModule } from './modules/users/users.module';
import { PrismaModule } from './prisma/prisma-module';
import { AuditService } from './shared/audit/audit.service';
import { JwtAuthGuard } from './shared/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from './shared/auth/guards/permissions.guard';
import { CacheModule } from './shared/cache/cache.module';
import { AppLogger } from './shared/logging/logger.service';
import { RateLimitGuard } from './shared/rate-limit/rate-limit.guard';
import { RequestContextMiddleware } from './shared/request-context/request-context.middleware';
import { RequestContextModule } from './shared/request-context/request-context.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    CacheModule,
    RequestContextModule,
    AuthModule,
    UsersModule,
    DashboardModule,
    CategoriesModule,
    CustomersModule,
    SuppliersModule,
    SupplierProductsModule,
    ProductsModule,
    AddressLookupModule,
    PaymentTermsModule,
  ],
  providers: [
    AppLogger,
    AuditService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RateLimitGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}
