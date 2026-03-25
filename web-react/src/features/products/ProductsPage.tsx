import { useMemo, useState } from "react";
import { toast } from "sonner";

import { CrudPageFactory } from "@/components/crud/CrudPageFactory";
import { RowActions } from "@/components/crud/RowActions";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { formatDateTimeBR } from "@/shared/utils/date";

import { ProductFormDialog } from "./ProductFormDialog";
import { useProducts, useDeleteProduct } from "./hooks";
import type { Product } from "./types";

export function ProductsPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Product | null>(null);
  const [deleteItem, setDeleteItem] = useState<Product | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search, 500);

  const { data, isLoading, isError, isFetching } = useProducts({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    sortBy: "name",
    sortDir: "asc",
  });

  const deleteMutation = useDeleteProduct();

  const items = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  function handleCreate() {
    setSelectedItem(null);
    setFormOpen(true);
  }

  function handleEdit(item: Product) {
    setSelectedItem(item);
    setFormOpen(true);
  }

  function handleDeleteConfirm() {
    if (!deleteItem) return;

    deleteMutation.mutate(deleteItem.id, {
      onSuccess: () => {
        toast.success("Produto removido com sucesso");
        setDeleteItem(null);
      },
      onError: () => toast.error("Erro ao remover produto"),
    });
  }

  if (isError) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <p className="text-sm text-red-500">Erro ao carregar produtos.</p>
      </div>
    );
  }

  const columns = [
    {
      header: "Produto",
      accessor: (row: Product) => (
        <div className="min-w-0 max-w-[24rem]">
          <p className="truncate font-semibold text-slate-900">{row.name}</p>
          <p className="truncate text-xs text-slate-500">{row.category?.name || "Sem categoria"}</p>
        </div>
      ),
    },
    {
      header: "Data de Criação",
      accessor: (row: Product) => (
        <span className="whitespace-nowrap tabular-nums">{formatDateTimeBR(row.createdAt)}</span>
      ),
    },
    {
      header: "Data de Última Alteração",
      accessor: (row: Product) => (
        <span className="whitespace-nowrap tabular-nums">{formatDateTimeBR(row.updatedAt)}</span>
      ),
    },
    {
      header: "Ações",
      accessor: (row: Product) => (
        <div className="flex justify-end">
          <RowActions item={row} onEdit={handleEdit} onDelete={setDeleteItem} />
        </div>
      ),
    },
  ];

  return (
    <>
      <CrudPageFactory
        title="Produtos"
        description="Gerencie o catálogo de produtos."
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onCreate={handleCreate}
        loading={isLoading}
        updating={isFetching}
        items={items}
        columns={columns}
        emptyTitle="Nenhum produto encontrado"
        emptyDescription="Crie um produto para começar."
        emptyActionLabel="Criar produto"
        onEmptyAction={handleCreate}
        page={meta?.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPageChange={setPage}
      />

      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        product={selectedItem}
      />

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={() => setDeleteItem(null)}
        title="Excluir produto"
        description={`Tem certeza que deseja remover \"${deleteItem?.name ?? ""}\"?`}
        confirmText="Excluir"
        cancelText="Cancelar"
        loading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}
