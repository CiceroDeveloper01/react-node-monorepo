import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFactory } from "@/components/crud/FormDialogFactory";
import { useUpdateUser } from "./hooks";
import { userRoles } from "./schemas";
import type { User } from "./types";
import type { AuthRole } from "@/features/auth/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
};

type FormValues = {
  role: AuthRole;
};

export function UserRoleDialog({ open, onOpenChange, user }: Props) {
  const updateUserMutation = useUpdateUser();
  const form = useForm<FormValues>({
    defaultValues: {
      role: user?.roles?.[0] ?? "CUSTOMER",
    },
  });

  useEffect(() => {
    form.reset({ role: user?.roles?.[0] ?? "CUSTOMER" });
  }, [form, open, user]);

  function handleSubmit() {
    if (!user) return;

    form.handleSubmit((values) => {
      updateUserMutation.mutate(
        { id: user.id, payload: { roles: [values.role] } },
        {
          onSuccess: () => {
            toast.success("Role atualizada com sucesso");
            onOpenChange(false);
          },
          onError: () => toast.error("Erro ao atualizar role"),
        },
      );
    })();
  }

  return (
    <FormDialogFactory
      open={open}
      onOpenChange={onOpenChange}
      title="Alterar role"
      description={`Atualize a role principal de ${user?.email ?? "usuário"}.`}
      onSubmit={handleSubmit}
      submitLabel="Salvar role"
      loading={updateUserMutation.isPending}
    >
      <div className="space-y-1">
        <label className="text-sm font-medium">Role</label>
        <select
          {...form.register("role")}
          className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
        >
          {userRoles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>
    </FormDialogFactory>
  );
}
