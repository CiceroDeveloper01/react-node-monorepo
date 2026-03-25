import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { FormDialogFactory } from "@/components/crud/FormDialogFactory";
import { Input } from "@/components/ui/input";

import { supplierProductSchema, type SupplierProductFormValues } from "./schemas";
import {
  useCreateSupplierProduct,
  useUpdateSupplierProduct,
} from "./hooks";
import type { SupplierProduct } from "./types";

type Props = {
  supplierId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: SupplierProduct | null;
};

export function SupplierProductFormDialog({
  supplierId,
  open,
  onOpenChange,
  item,
}: Props) {
  const createMutation = useCreateSupplierProduct(supplierId);
  const updateMutation = useUpdateSupplierProduct(supplierId);

  const isEditing = !!item;
  const loading = createMutation.isPending || updateMutation.isPending;

  const form = useForm<SupplierProductFormValues>({
    resolver: zodResolver(supplierProductSchema),
    defaultValues: {
      productId: "",
      cost: 0,
      leadTimeDays: 0,
      minOrderQty: 1,
      supplierSku: "",
      isPreferred: false,
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (item) {
      form.reset({
        productId: item.productId,
        cost: item.cost,
        leadTimeDays: item.leadTimeDays,
        minOrderQty: item.minOrderQty,
        supplierSku: item.supplierSku,
        isPreferred: item.isPreferred,
      });
      return;
    }

    form.reset({
      productId: "",
      cost: 0,
      leadTimeDays: 0,
      minOrderQty: 1,
      supplierSku: "",
      isPreferred: false,
    });
  }, [item, form, open]);

  function handleSubmit() {
    form.handleSubmit((values) => {
      if (isEditing && item) {
        updateMutation.mutate(
          {
            productId: item.productId,
            payload: values,
          },
          {
            onSuccess: () => {
              toast.success("Vínculo atualizado com sucesso");
              onOpenChange(false);
            },
            onError: () => toast.error("Erro ao atualizar vínculo"),
          },
        );
        return;
      }

      createMutation.mutate(values, {
        onSuccess: () => {
          toast.success("Vínculo criado com sucesso");
          onOpenChange(false);
        },
        onError: () => toast.error("Erro ao criar vínculo"),
      });
    })();
  }

  return (
    <FormDialogFactory
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Editar vínculo" : "Novo vínculo"}
      description="Vincule um produto ao fornecedor atual."
      onSubmit={handleSubmit}
      submitLabel={isEditing ? "Salvar" : "Criar"}
      loading={loading}
      disableSubmit={!form.formState.isValid}
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1 col-span-2">
          <label className="text-sm font-medium">Product ID</label>
          <Input {...form.register("productId")} disabled={isEditing} />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Custo</label>
          <Input
            type="number"
            step="0.01"
            {...form.register("cost", { valueAsNumber: true })}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Prazo (dias)</label>
          <Input
            type="number"
            {...form.register("leadTimeDays", { valueAsNumber: true })}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">MOQ</label>
          <Input
            type="number"
            {...form.register("minOrderQty", { valueAsNumber: true })}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">SKU fornecedor</label>
          <Input {...form.register("supplierSku")} />
        </div>
      </div>
    </FormDialogFactory>
  );
}
