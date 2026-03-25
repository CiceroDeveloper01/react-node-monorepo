import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { FormDialogFactory } from "@/components/crud/FormDialogFactory";
import { Input } from "@/components/ui/input";

import { productSchema, type ProductFormValues } from "./schemas";
import { useCategoryOptions, useCreateProduct, useUpdateProduct } from "./hooks";
import { mapProductToFormValues } from "./mappers";
import type { Product } from "./types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
};

export function ProductFormDialog({ open, onOpenChange, product }: Props) {
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const { options: categoryOptions, isLoading: isCategoriesLoading } = useCategoryOptions();

  const isEditing = !!product;
  const loading = createMutation.isPending || updateMutation.isPending;
  const hasCategories = categoryOptions.length > 0;

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: "", categoryId: "" },
    mode: "onChange",
  });

  useEffect(() => {
    if (product) {
      form.reset(mapProductToFormValues(product));
      return;
    }

    form.reset({ name: "", categoryId: "" });
  }, [product, form, open]);

  function handleSubmit() {
    form.handleSubmit((values) => {
      const payload = {
        name: values.name,
        categoryId: values.categoryId,
      };

      if (isEditing && product) {
        updateMutation.mutate(
          { id: product.id, payload },
          {
            onSuccess: () => {
              toast.success("Produto atualizado com sucesso");
              onOpenChange(false);
            },
            onError: () => toast.error("Erro ao atualizar produto"),
          },
        );
        return;
      }

      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success("Produto criado com sucesso");
          onOpenChange(false);
        },
        onError: () => toast.error("Erro ao criar produto"),
      });
    })();
  }

  return (
    <FormDialogFactory
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Editar produto" : "Novo produto"}
      description="Cadastre os dados base do produto."
      onSubmit={handleSubmit}
      submitLabel={isEditing ? "Salvar" : "Criar"}
      loading={loading}
      disableSubmit={!form.formState.isValid || isCategoriesLoading || !hasCategories}
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-sm font-medium">Nome</label>
          <Input {...form.register("name")} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Categoria</label>
          <select
            {...form.register("categoryId")}
            className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
            disabled={isCategoriesLoading || !hasCategories}
          >
            <option value="">
              {isCategoriesLoading ? "Carregando categorias..." : "Selecione uma categoria"}
            </option>
            {categoryOptions.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
          {!isCategoriesLoading && !hasCategories ? (
            <p className="text-xs text-amber-600">
              Nenhuma categoria disponível. Cadastre uma categoria antes de criar produtos.
            </p>
          ) : null}
        </div>
      </div>
    </FormDialogFactory>
  );
}
