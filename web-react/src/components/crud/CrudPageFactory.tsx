import { ReactNode } from "react";
import { DataTable } from "./DataTable";
import { DataTableToolbar } from "./DataTableToolbar";
import { DataTablePagination } from "./DataTablePagination";
import { DataTableSkeleton } from "./DataTableSkeleton";
import { EmptyState } from "./EmptyState";

type Column<T> = {
  header: string;
  accessor: (row: T) => ReactNode;
};

type CrudPageFactoryProps<T> = {
  title: string;
  description?: string;

  search: string;
  onSearchChange: (value: string) => void;
  onCreate?: () => void;

  loading?: boolean;
  updating?: boolean;

  items: T[];
  columns: Column<T>[];

  emptyTitle: string;
  emptyDescription: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;

  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function CrudPageFactory<T>({
  title,
  description,
  search,
  onSearchChange,
  onCreate,
  loading = false,
  updating = false,
  items,
  columns,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  page,
  totalPages,
  onPageChange,
}: CrudPageFactoryProps<T>) {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-slate-600">{description}</p>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <DataTableToolbar
          search={search}
          onSearchChange={onSearchChange}
          onCreate={onCreate}
        />

        {updating && !loading && (
          <p className="mb-3 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
            Atualizando resultados...
          </p>
        )}

        {loading ? (
          <DataTableSkeleton />
        ) : items.length === 0 ? (
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            actionLabel={emptyActionLabel}
            onAction={onEmptyAction}
          />
        ) : (
          <>
            <DataTable columns={columns} data={items} />

            <DataTablePagination
              page={page}
              totalPages={totalPages}
              onPageChange={onPageChange}
            />
          </>
        )}
      </div>
    </section>
  );
}
