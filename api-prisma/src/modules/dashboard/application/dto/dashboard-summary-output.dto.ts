import { ApiProperty } from '@nestjs/swagger';
import { RecentCustomerDashboardOutputDto } from './recent-customer-dashboard-output.dto';
import { RecentProductDashboardOutputDto } from './recent-product-dashboard-output.dto';

export class DashboardSummaryOutputDto {
  @ApiProperty({ example: 12 })
  categoriesCount!: number;

  @ApiProperty({ example: 53 })
  customersCount!: number;

  @ApiProperty({ example: 17 })
  suppliersCount!: number;

  @ApiProperty({ example: 144 })
  productsCount!: number;

  @ApiProperty({ type: [RecentCustomerDashboardOutputDto] })
  recentCustomers!: RecentCustomerDashboardOutputDto[];

  @ApiProperty({ type: [RecentProductDashboardOutputDto] })
  recentProducts!: RecentProductDashboardOutputDto[];
}
