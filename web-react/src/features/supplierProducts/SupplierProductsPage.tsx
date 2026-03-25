import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

import { CrudPageFactory } from "@/components/crud/CrudPageFactory";
import { RowActions } from "@/components/crud/RowActions";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { formatDateTimeBR } from "@/shared/utils/date";

import {
  useDeleteSupplierProduct,
  useMarkPreferredSupplierProduct,
  useSupplierProducts,
} from "./hooks";
import { SupplierProductFormDialog } from "./SupplierProductFormDialog";
import type { SupplierProduct } from "./types";

export function SupplierProductsPage() {
  const params = useParams<{ supplierId: string }>();
  const supplierId = params.supplierId ?? "";

  const [formOpen, setFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SupplierProduct | null>(null);
  const [deleteItem, setDeleteItem] = useState<SupplierProduct | null>(null);

  const { data, isLoading, isError, isFetching } = useSupplierProducts(supplierId);
  const deleteMutation = useDeleteSupplierProduct(supplierId);
  const preferredMutation = useMarkPreferredSupplierProduct(supplierId);

  const items = useMemo(() => data ?? [], [data]);

  function handleCreate() {
    setSelectedItem(null);
    setFormOpen(true);
  }

  function handleEdit(item: SupplierProduct) {
    setSelectedItem(item);
    setFormOpen(true);
  }

  function handleDeleteConfirm() {
    if (!deleteItem) return;

    deleteMutation.mutate(deleteItem.productId, {
      onSuccess: () => {
        toast.success("Vínculo removido com sucesso");
        setDeleteItem(null);
      },
      onError: () => toast.error("Erro ao remover vínculo"),
    });
  }

  if (!supplierId) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <p className="text-sm text-red-500">SupplierId é obrigatório na rota.</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <p className="text-sm text-red-500">Erro ao carregar catálogo do fornecedor.</p>
      </div>
    );
  }

  const columns = [
    {
      header: "Produto",
      accessor: (row: SupplierProduct) => (
        <div className="min-w-0 max-w-[24rem]">
          <p className="truncate font-semibold text-slate-900">{row.productName ?? row.productId}</p>
          <p className="truncate text-xs text-slate-500">{row.supplierSku}</p>
        </div>
      ),
    },
    {
      header: "Custo",
      accessor: (row: SupplierProduct) =>
        row.cost.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
    },
    { header: "Prazo", accessor: (row: SupplierProduct) => `${row.leadTimeDays} dias` },
    { header: "MOQ", accessor: (row: SupplierProduct) => row.minOrderQty },
    {
      header: "Preferred",
      accessor: (row: SupplierProduct) => (
        <Button
          variant={row.isPreferred ? "default" : "outline"}
          size="sm"
          onClick={() => {
            preferredMutation.mutate(row.productId, {
              onSuccess: () => toast.success("Produto marcado como preferred"),
              onError: () => toast.error("Erro ao marcar preferred"),
            });
          }}
          disabled={preferredMutation.isPending}
        >
          {row.isPreferred ? "Sim" : "Marcar"}
        </Button>
      ),
    },
    {
      header: "Data de Criação",
      accessor: (row: SupplierProduct) => (
        <span className="whitespace-nowrap tabular-nums">{formatDateTimeBR(row.createdAt)}</span>
      ),
    },
    {
      header: "Data de Última Alteração",
      accessor: (row: SupplierProduct) => (
        <span className="whitespace-nowrap tabular-nums">{formatDateTimeBR(row.updatedAt)}</span>
      ),
    },
    {
      header: "Ações",
      accessor: (row: SupplierProduct) => (
        <div className="flex justify-end">
          <RowActions item={row} onEdit={handleEdit} onDelete={setDeleteItem} />
        </div>
      ),
    },
  ];

  return (
    <>
      <CrudPageFactory
        title="Catálogo do fornecedor"
        description={`SupplierId: ${supplierId}`}
        search=""
        onSearchChange={() => undefined}
        onCreate={handleCreate}
        loading={isLoading}
        updating={isFetching}
        items={items}
        columns={columns}
        emptyTitle="Nenhum vínculo encontrado"
        emptyDescription="Adicione um produto a este fornecedor."
        emptyActionLabel="Adicionar vínculo"
        onEmptyAction={handleCreate}
        page={1}
        totalPages={1}
        onPageChange={() => undefined}
      />

      <SupplierProductFormDialog
        supplierId={supplierId}
        open={formOpen}
        onOpenChange={setFormOpen}
        item={selectedItem}
      />

      <ConfirmDialog
        open={!!deleteItem}
        onOpenChange={() => setDeleteItem(null)}
        title="Excluir vínculo"
        description="Tem certeza que deseja remover o vínculo com este produto?"
        confirmText="Excluir"
        cancelText="Cancelar"
        loading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}
