import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FormDialogFactory } from "@/components/crud/FormDialogFactory";
import { Input } from "@/components/ui/input";
import { useCreateUser, useUpdateUser } from "./hooks";
import { userFormSchema, userRoles, type UserFormValues } from "./schemas";
import type { User } from "./types";
import type { AuthRole } from "@/features/auth/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
};

export function UserFormDialog({ open, onOpenChange, user }: Props) {
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const isEditing = Boolean(user);
  const loading = createMutation.isPending || updateMutation.isPending;

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      email: "",
      roles: ["CUSTOMER"],
      status: "ACTIVE",
      password: "",
    },
    mode: "onChange",
  });

  useEffect(() => {
    form.reset({
      email: user?.email ?? "",
      roles: user?.roles?.length ? user.roles : ["CUSTOMER"],
      status: user?.status ?? "ACTIVE",
      password: "",
    });
  }, [form, open, user]);

  const selectedRoles = form.watch("roles");

  function toggleRole(role: AuthRole, checked: boolean) {
    const nextRoles = checked
      ? [...new Set([...(selectedRoles ?? []), role])]
      : (selectedRoles ?? []).filter((item) => item !== role);

    form.setValue("roles", nextRoles, { shouldValidate: true, shouldDirty: true });
  }

  function handleSubmit() {
    form.handleSubmit((values) => {
      if (!isEditing && !values.password) {
        form.setError("password", { message: "Senha é obrigatória para criar usuário" });
        return;
      }

      const payload = {
        email: values.email,
        roles: values.roles,
        status: values.status,
        ...(values.password ? { password: values.password } : {}),
      };

      if (isEditing && user) {
        updateMutation.mutate(
          { id: user.id, payload },
          {
            onSuccess: () => {
              toast.success("Usuário atualizado com sucesso");
              onOpenChange(false);
            },
            onError: () => toast.error("Erro ao atualizar usuário"),
          },
        );
        return;
      }

      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success("Usuário criado com sucesso");
          onOpenChange(false);
        },
        onError: () => toast.error("Erro ao criar usuário"),
      });
    })();
  }

  return (
    <FormDialogFactory
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Editar usuário" : "Novo usuário"}
      description="Gerencie dados de acesso e permissões do usuário."
      onSubmit={handleSubmit}
      submitLabel={isEditing ? "Salvar" : "Criar"}
      loading={loading}
      disableSubmit={!form.formState.isValid || (!isEditing && !form.watch("password"))}
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-sm font-medium">E-mail</label>
          <Input type="email" {...form.register("email")} />
          {form.formState.errors.email ? (
            <p className="text-xs text-red-500">{form.formState.errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Status</label>
          <select
            {...form.register("status")}
            className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>

        <div className="col-span-2 space-y-2">
          <label className="text-sm font-medium">Roles</label>
          <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-3">
            {userRoles.map((role) => (
              <label key={role} className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={(selectedRoles ?? []).includes(role)}
                  onChange={(event) => toggleRole(role, event.target.checked)}
                />
                <span>{role}</span>
              </label>
            ))}
          </div>
          {form.formState.errors.roles ? (
            <p className="text-xs text-red-500">{form.formState.errors.roles.message}</p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">{isEditing ? "Nova senha (opcional)" : "Senha"}</label>
          <Input type="password" {...form.register("password")} />
          {form.formState.errors.password ? (
            <p className="text-xs text-red-500">{form.formState.errors.password.message}</p>
          ) : null}
        </div>
      </div>
    </FormDialogFactory>
  );
}
