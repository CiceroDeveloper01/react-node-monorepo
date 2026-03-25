import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type DashboardMetricCardProps = {
  title: string;
  description: string;
  value?: number;
  href: string;
  icon: ReactNode;
  isLoading?: boolean;
  isError?: boolean;
};

export function DashboardMetricCard({
  title,
  description,
  value,
  href,
  icon,
  isLoading = false,
  isError = false,
}: DashboardMetricCardProps) {
  return (
    <Card className="transition hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>{title}</CardTitle>
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          {icon}
        </span>
      </CardHeader>

      <CardContent className="space-y-1">
        {isLoading ? (
          <div className="h-8 w-16 animate-pulse rounded bg-slate-200" />
        ) : isError ? (
          <p className="text-sm text-red-500">Failed to load</p>
        ) : (
          <p className="text-3xl font-semibold tracking-tight text-slate-900">{value ?? 0}</p>
        )}
        <CardDescription>{description}</CardDescription>
        <Link to={href} className="inline-block pt-1 text-xs font-medium text-slate-500 hover:text-slate-800">
          Open module
        </Link>
      </CardContent>
    </Card>
  );
}
