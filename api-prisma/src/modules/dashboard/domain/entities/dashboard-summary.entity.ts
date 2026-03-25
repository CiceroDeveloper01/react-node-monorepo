import { DashboardSummaryOutputDto } from '../../application/dto/dashboard-summary-output.dto';

type RecentCustomerDashboard = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
};

type RecentProductDashboard = {
  id: string;
  name: string;
  categoryName: string;
  createdAt: Date;
};

type DashboardSummaryProps = {
  categoriesCount: number;
  customersCount: number;
  suppliersCount: number;
  productsCount: number;
  recentCustomers: RecentCustomerDashboard[];
  recentProducts: RecentProductDashboard[];
};

export class DashboardSummary {
  private constructor(
    public readonly categoriesCount: number,
    public readonly customersCount: number,
    public readonly suppliersCount: number,
    public readonly productsCount: number,
    public readonly recentCustomers: RecentCustomerDashboard[],
    public readonly recentProducts: RecentProductDashboard[],
  ) {}

  static create(props: DashboardSummaryProps): DashboardSummary {
    return new DashboardSummary(
      props.categoriesCount,
      props.customersCount,
      props.suppliersCount,
      props.productsCount,
      props.recentCustomers,
      props.recentProducts,
    );
  }

  toOutput(): DashboardSummaryOutputDto {
    return {
      categoriesCount: this.categoriesCount,
      customersCount: this.customersCount,
      suppliersCount: this.suppliersCount,
      productsCount: this.productsCount,
      recentCustomers: this.recentCustomers.map((customer) => ({ ...customer })),
      recentProducts: this.recentProducts.map((product) => ({ ...product })),
    };
  }
}
