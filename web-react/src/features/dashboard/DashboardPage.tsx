import { formatDateTimeBR } from "@/shared/utils/date";
import { DashboardMetricCard } from "./components/DashboardMetricCard";
import { QuickActionCard } from "./components/QuickActionCard";
import { RecentItemsCard } from "./components/RecentItemsCard";
import { useDashboardSummary } from "./hooks";
import type { DashboardMetricCard as DashboardMetricCardType } from "./types";

const metricCards: DashboardMetricCardType[] = [
  {
    key: "categoriesCount",
    title: "Categories",
    description: "Registered category groups",
    href: "/categories",
  },
  {
    key: "customersCount",
    title: "Customers",
    description: "Registered customers",
    href: "/customers",
  },
  {
    key: "suppliersCount",
    title: "Suppliers",
    description: "Active suppliers",
    href: "/suppliers",
  },
  {
    key: "productsCount",
    title: "Products",
    description: "Cataloged products",
    href: "/products",
  },
];

export function DashboardPage() {
  const summaryQuery = useDashboardSummary();
  const summary = summaryQuery.data;

  return (
    <section className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-600">
          Overview of your business entities and recent activity.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((metric, index) => (
          <DashboardMetricCard
            key={metric.key}
            title={metric.title}
            description={metric.description}
            value={summary?.[metric.key]}
            href={metric.href}
            icon={<MetricIcon index={index} />}
            isLoading={summaryQuery.isLoading}
            isError={summaryQuery.isError}
          />
        ))}
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Quick Actions</h3>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <QuickActionCard
            title="New Category"
            description="Open category workspace"
            href="/categories"
            icon={<TagIcon />}
          />
          <QuickActionCard
            title="New Customer"
            description="Open customer workspace"
            href="/customers"
            icon={<UsersIcon />}
          />
          <QuickActionCard
            title="New Supplier"
            description="Open supplier workspace"
            href="/suppliers"
            icon={<BuildingIcon />}
          />
          <QuickActionCard
            title="New Product"
            description="Open product workspace"
            href="/products"
            icon={<BoxIcon />}
          />
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <RecentItemsCard
          title="Recent Customers"
          description="Latest customer registrations"
          icon={<UsersIcon />}
          isLoading={summaryQuery.isLoading}
          isError={summaryQuery.isError}
          emptyText="No recent customers found."
          items={(summary?.recentCustomers ?? []).map((customer) => ({
            id: customer.id,
            title: customer.name,
            subtitle: customer.email,
            meta: `Created ${formatDateTimeBR(customer.createdAt)}`,
          }))}
        />

        <RecentItemsCard
          title="Recent Products"
          description="Latest catalog entries"
          icon={<BoxIcon />}
          isLoading={summaryQuery.isLoading}
          isError={summaryQuery.isError}
          emptyText="No recent products found."
          items={(summary?.recentProducts ?? []).map((product) => ({
            id: product.id,
            title: product.name,
            subtitle: product.categoryName || "No category",
            meta: `Created ${formatDateTimeBR(product.createdAt)}`,
          }))}
        />
      </section>
    </section>
  );
}

function metricIconClassName() {
  return "h-4 w-4";
}

function MetricIcon({ index }: { index: number }) {
  if (index === 0) return <TagIcon />;
  if (index === 1) return <UsersIcon />;
  if (index === 2) return <BuildingIcon />;
  return <BoxIcon />;
}

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={metricIconClassName()}>
      <path d="M20 10L12 2H4v8l8 8 8-8z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={metricIconClassName()}>
      <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <path d="M20 8v6" />
      <path d="M23 11h-6" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={metricIconClassName()}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M8 8h2M14 8h2M8 12h2M14 12h2M8 16h8" />
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={metricIconClassName()}>
      <path d="M21 8l-9-5-9 5 9 5 9-5z" />
      <path d="M3 8v8l9 5 9-5V8" />
    </svg>
  );
}
