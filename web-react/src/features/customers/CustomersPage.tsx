import { useMemo, useState } from "react";
import { toast } from "sonner";

import { CrudPageFactory } from "@/components/crud/CrudPageFactory";
import { RowActions } from "@/components/crud/RowActions";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { formatDateTimeBR } from "@/shared/utils/date";
import { formatCpf, formatPhone } from "@/shared/utils/inputMasks";

import { CustomerFormDialog } from "./CustomerFormDialog";
import { useCustomers, useDeleteCustomer } from "./hooks";
import type { Customer } from "./types";

export function CustomersPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Customer | null>(null);
  const [deleteItem, setDeleteItem] = useState<Customer | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search, 500);

  const { data, isLoading, isError, isFetching } = useCustomers({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    sortBy: "name",
    sortDir: "asc",
  });

  const deleteMutation = useDeleteCustomer();

  const items = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  function handleCreate() {
    setSelectedItem(null);
    setFormOpen(true);
  }

  function handleEdit(item: Customer) {
    setSelectedItem(item);
    setFormOpen(true);
  }

  function handleDeleteConfirm() {
    if (!deleteItem) return;

    deleteMutation.mutate(deleteItem.id, {
      onSuccess: () => {
        toast.success("Cliente removido com sucesso");
        setDeleteItem(null);
      },
      onError: () => toast.error("Erro ao remover cliente"),
    });
  }

  if (isError) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <p className="text-sm text-red-500">Erro ao carregar clientes.</p>
      </div>
    );
  }

  const columns = [
    {
      header: "Nome",
      accessor: (row: Customer) => (
        <div className="min-w-0 max-w-[22rem]">
          <p className="truncate text-sm font-semibold text-slate-900">{row.name}</p>
          <p className="truncate text-xs text-slate-500" title={row.email}>
            {row.email}
          </p>
        </div>
      ),
    },
    {
      header: "CPF",
      accessor: (row: Customer) => (
        <span className="whitespace-nowrap text-sm tabular-nums">{formatCpf(row.cpf)}</span>
      ),
    },
    {
      header: "Celular",
      accessor: (row: Customer) => (
        <span className="whitespace-nowrap text-sm tabular-nums">{formatPhone(row.phone)}</span>
      ),
    },
    {
      header: "Data de Criação",
      accessor: (row: Customer) => (
        <span className="whitespace-nowrap text-sm tabular-nums">
          {formatDateTimeBR(row.createdAt)}
        </span>
      ),
    },
    {
      header: "Ações",
      accessor: (row: Customer) => (
        <div className="flex justify-end">
          <RowActions item={row} onEdit={handleEdit} onDelete={setDeleteItem} />
        </div>
      ),
    },
  ];

  return (
    <>
      <CrudPageFactory
        title="Clientes"
        description="Gerencie os clientes cadastrados."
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
        emptyTitle="Nenhum cliente encontrado"
        emptyDescription="Crie um cliente para começar."
        emptyActionLabel="Criar cliente"
        onEmptyAction={handleCreate}
        page={meta?.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPageChange={setPage}
      />

      <CustomerFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        customer={selectedItem}
      />

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={() => setDeleteItem(null)}
        title="Excluir cliente"
        description={`Tem certeza que deseja remover \"${deleteItem?.name ?? ""}\"?`}
        confirmText="Excluir"
        cancelText="Cancelar"
        loading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}
