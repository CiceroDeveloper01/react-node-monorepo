import { useMemo, useState } from "react";
import { toast } from "sonner";

import { CrudPageFactory } from "@/components/crud/CrudPageFactory";
import { RowActions } from "@/components/crud/RowActions";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { formatDateTimeBR } from "@/shared/utils/date";

import { CategoryFormDialog } from "./CategoryFormDialog";
import { useCategories, useDeleteCategory } from "./hooks";
import type { Category } from "./types";

export function CategoriesPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [deleteItem, setDeleteItem] = useState<Category | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search, 500);

  const { data, isLoading, isError, isFetching } = useCategories({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    sortBy: "name",
    sortDir: "asc",
  });

  const deleteMutation = useDeleteCategory();

  const categories = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  function handleCreate() {
    setSelectedCategory(null);
    setFormOpen(true);
  }

  function handleEdit(category: Category) {
    setSelectedCategory(category);
    setFormOpen(true);
  }

  function handleDetails(category: Category) {
    toast.info(`Categoria: ${category.name}`);
  }

  function handleDeleteClick(category: Category) {
    setDeleteItem(category);
  }

  function handleDeleteConfirm() {
    if (!deleteItem) return;

    deleteMutation.mutate(deleteItem.id, {
      onSuccess: () => {
        toast.success("Categoria removida com sucesso");
        setDeleteItem(null);
      },
      onError: () => {
        toast.error("Erro ao remover categoria");
      },
    });
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  if (isError) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <p className="text-sm text-red-500">Erro ao carregar categorias.</p>
      </div>
    );
  }

  const columns = [
    {
      header: "Nome",
      accessor: (row: Category) => (
        <div className="min-w-0 max-w-[24rem]">
          <p className="truncate font-semibold text-slate-900">{row.name}</p>
          <p className="truncate text-xs text-slate-500">{row.id}</p>
        </div>
      ),
    },
    {
      header: "Data de Criação",
      accessor: (row: Category) => (
        <span className="whitespace-nowrap tabular-nums">{formatDateTimeBR(row.createdAt)}</span>
      ),
    },
    {
      header: "Data de Última Alteração",
      accessor: (row: Category) => (
        <span className="whitespace-nowrap tabular-nums">{formatDateTimeBR(row.updatedAt)}</span>
      ),
    },
    {
      header: "Ações",
      accessor: (row: Category) => (
        <div className="flex justify-end">
          <RowActions
            item={row}
            onDetails={handleDetails}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <CrudPageFactory
        title="Categorias"
        description="Gerencie as categorias cadastradas na API Prisma."
        search={search}
        onSearchChange={handleSearchChange}
        onCreate={handleCreate}
        loading={isLoading}
        updating={isFetching}
        items={categories}
        columns={columns}
        emptyTitle="Nenhuma categoria encontrada"
        emptyDescription="Tente ajustar a busca ou criar uma nova categoria."
        emptyActionLabel="Criar categoria"
        onEmptyAction={handleCreate}
        page={meta?.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPageChange={setPage}
      />

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        category={selectedCategory}
      />

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={() => setDeleteItem(null)}
        title="Excluir categoria"
        description={`Tem certeza que deseja remover "${deleteItem?.name ?? ""}"? Esta ação não poderá ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        loading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}
