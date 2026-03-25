import { useMemo, useState } from "react";
import { toast } from "sonner";

import { CrudPageFactory } from "@/components/crud/CrudPageFactory";
import { RowActions } from "@/components/crud/RowActions";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { formatDateTimeBR } from "@/shared/utils/date";
import { formatCnpj, formatPhone } from "@/shared/utils/inputMasks";

import { SupplierFormDialog } from "./SupplierFormDialog";
import { useSuppliers, useDeleteSupplier } from "./hooks";
import type { Supplier } from "./types";

export function SuppliersPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Supplier | null>(null);
  const [deleteItem, setDeleteItem] = useState<Supplier | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search, 500);

  const { data, isLoading, isError, isFetching } = useSuppliers({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    sortBy: "companyName",
    sortDir: "asc",
  });

  const deleteMutation = useDeleteSupplier();

  const items = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  function handleCreate() {
    setSelectedItem(null);
    setFormOpen(true);
  }

  function handleEdit(item: Supplier) {
    setSelectedItem(item);
    setFormOpen(true);
  }

  function handleDeleteConfirm() {
    if (!deleteItem) return;

    deleteMutation.mutate(deleteItem.id, {
      onSuccess: () => {
        toast.success("Fornecedor removido com sucesso");
        setDeleteItem(null);
      },
      onError: () => toast.error("Erro ao remover fornecedor"),
    });
  }

  if (isError) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <p className="text-sm text-red-500">Erro ao carregar fornecedores.</p>
      </div>
    );
  }

  const columns = [
    {
      header: "Fornecedor",
      accessor: (row: Supplier) => (
        <div className="min-w-0 max-w-[24rem]">
          <p className="truncate font-semibold text-slate-900">{row.companyName}</p>
          <p className="truncate text-xs text-slate-500" title={row.email}>
            {row.email}
          </p>
        </div>
      ),
    },
    {
      header: "CNPJ",
      accessor: (row: Supplier) => (
        <span className="whitespace-nowrap tabular-nums">{formatCnpj(row.cnpj)}</span>
      ),
    },
    {
      header: "Celular",
      accessor: (row: Supplier) => (
        <span className="whitespace-nowrap tabular-nums">{formatPhone(row.phone)}</span>
      ),
    },
    {
      header: "Data de Criação",
      accessor: (row: Supplier) => (
        <span className="whitespace-nowrap tabular-nums">{formatDateTimeBR(row.createdAt)}</span>
      ),
    },
    {
      header: "Data de Última Alteração",
      accessor: (row: Supplier) => (
        <span className="whitespace-nowrap tabular-nums">{formatDateTimeBR(row.updatedAt)}</span>
      ),
    },
    {
      header: "Ações",
      accessor: (row: Supplier) => (
        <div className="flex justify-end">
          <RowActions item={row} onEdit={handleEdit} onDelete={setDeleteItem} />
        </div>
      ),
    },
  ];

  return (
    <>
      <CrudPageFactory
        title="Fornecedores"
        description="Gerencie os fornecedores e termos de pagamento."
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
        emptyTitle="Nenhum fornecedor encontrado"
        emptyDescription="Crie um fornecedor para começar."
        emptyActionLabel="Criar fornecedor"
        onEmptyAction={handleCreate}
        page={meta?.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPageChange={setPage}
      />

      <SupplierFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        supplier={selectedItem}
      />

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={() => setDeleteItem(null)}
        title="Excluir fornecedor"
        description={`Tem certeza que deseja remover \"${deleteItem?.companyName ?? ""}\"?`}
        confirmText="Excluir"
        cancelText="Cancelar"
        loading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}
