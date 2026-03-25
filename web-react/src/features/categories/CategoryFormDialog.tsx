import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { FormDialogFactory } from "@/components/crud/FormDialogFactory";

import { categorySchema, type CategoryFormValues } from "./schemas";
import { useCreateCategory, useUpdateCategory } from "./hooks";
import type { Category } from "./types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category | null;
};

export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
}: Props) {
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();

  const isEditing = !!category;
  const loading = createMutation.isPending || updateMutation.isPending;

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (category) {
      form.reset({ name: category.name });
    } else {
      form.reset({ name: "" });
    }
  }, [category, form, open]);

  function handleSubmit() {
    form.handleSubmit((values) => {
      if (isEditing && category) {
        updateMutation.mutate(
          { id: category.id, payload: { name: values.name } },
          {
            onSuccess: () => {
              toast.success("Categoria atualizada com sucesso");
              onOpenChange(false);
            },
            onError: () => {
              toast.error("Erro ao atualizar categoria");
            },
          }
        );
        return;
      }

      createMutation.mutate(
        { name: values.name },
        {
          onSuccess: () => {
            toast.success("Categoria criada com sucesso");
            onOpenChange(false);
          },
          onError: () => {
            toast.error("Erro ao criar categoria");
          },
        }
      );
    })();
  }

  return (
    <FormDialogFactory
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Editar categoria" : "Nova categoria"}
      description={
        isEditing
          ? "Atualize os dados da categoria."
          : "Preencha os dados para criar uma nova categoria."
      }
      onSubmit={handleSubmit}
      submitLabel={isEditing ? "Salvar" : "Criar"}
      loading={loading}
      disableSubmit={!form.formState.isValid}
    >
      <div className="space-y-2">
        <label className="text-sm font-medium">Nome</label>
        <Input
          placeholder="Digite o nome da categoria"
          {...form.register("name")}
        />
        {form.formState.errors.name && (
          <p className="text-sm text-red-500">
            {form.formState.errors.name.message}
          </p>
        )}
      </div>
    </FormDialogFactory>
  );
}
