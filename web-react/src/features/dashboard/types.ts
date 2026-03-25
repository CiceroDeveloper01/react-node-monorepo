export type DashboardRecentCustomer = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

export type DashboardRecentProduct = {
  id: string;
  name: string;
  categoryName: string;
  createdAt: string;
};

export type DashboardSummary = {
  categoriesCount: number;
  customersCount: number;
  suppliersCount: number;
  productsCount: number;
  recentCustomers: DashboardRecentCustomer[];
  recentProducts: DashboardRecentProduct[];
};

export type DashboardMetricCard = {
  key: keyof Pick<
    DashboardSummary,
    "categoriesCount" | "customersCount" | "suppliersCount" | "productsCount"
  >;
  title: string;
  description: string;
  href: string;
};
