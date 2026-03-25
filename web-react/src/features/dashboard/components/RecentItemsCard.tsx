import type { ReactNode } from "react";
import { EmptyState } from "@/components/crud/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type RecentItem = {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
};

type RecentItemsCardProps = {
  title: string;
  description: string;
  items: RecentItem[];
  emptyText: string;
  isLoading?: boolean;
  isError?: boolean;
  icon: ReactNode;
};

export function RecentItemsCard({
  title,
  description,
  items,
  emptyText,
  isLoading = false,
  isError = false,
  icon,
}: RecentItemsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle>{title}</CardTitle>
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          {icon}
        </span>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            Failed to load this section.
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="Nothing to show yet"
            description={emptyText}
          />
        ) : (
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id} className="rounded-xl border border-slate-200 p-3">
                <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
                <p className="truncate text-xs text-slate-500">{item.subtitle}</p>
                <p className="mt-1 text-xs text-slate-400">{item.meta}</p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
