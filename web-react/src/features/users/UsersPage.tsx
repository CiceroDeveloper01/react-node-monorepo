import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CrudPageFactory } from "@/components/crud/CrudPageFactory";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { formatDateTimeBR } from "@/shared/utils/date";
import { useDeleteUser, useUpdateUser, useUsers } from "./hooks";
import { UserFormDialog } from "./UserFormDialog";
import { UserRoleDialog } from "./UserRoleDialog";
import type { User } from "./types";

export function UsersPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [roleUser, setRoleUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search, 500);
  const deleteMutation = useDeleteUser();
  const updateMutation = useUpdateUser();

  const { data, isLoading, isError, isFetching } = useUsers({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
  });

  const items = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  function handleCreate() {
    setSelectedUser(null);
    setFormOpen(true);
  }

  function handleEdit(user: User) {
    setSelectedUser(user);
    setFormOpen(true);
  }

  function handleDeleteConfirm() {
    if (!deleteUser) return;

    deleteMutation.mutate(deleteUser.id, {
      onSuccess: () => {
        toast.success("Usuário removido com sucesso");
        setDeleteUser(null);
      },
      onError: () => toast.error("Erro ao remover usuário"),
    });
  }

  function handleToggleStatus(user: User) {
    updateMutation.mutate(
      {
        id: user.id,
        payload: {
          status: user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
        },
      },
      {
        onSuccess: () => {
          toast.success(
            user.status === "ACTIVE" ? "Usuário desativado com sucesso" : "Usuário ativado com sucesso",
          );
        },
        onError: () => toast.error("Erro ao atualizar status do usuário"),
      },
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <p className="text-sm text-red-500">Erro ao carregar usuários.</p>
      </div>
    );
  }

  const columns = [
    {
      header: "Usuário",
      accessor: (row: User) => (
        <div className="min-w-0 max-w-[24rem]">
          <p className="truncate font-semibold text-slate-900">{row.email}</p>
          <p className="truncate text-xs text-slate-500">{row.id}</p>
        </div>
      ),
    },
    {
      header: "Roles",
      accessor: (row: User) => (
        <div className="min-w-0 max-w-[18rem]">
          <p className="truncate text-sm font-medium text-slate-700">{row.roles.join(", ")}</p>
          <p className="truncate text-xs text-slate-500">{row.permissions.join(", ")}</p>
        </div>
      ),
    },
    {
      header: "Status",
      accessor: (row: User) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
            row.status === "ACTIVE"
              ? "bg-emerald-100 text-emerald-700"
              : "bg-slate-200 text-slate-700"
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      header: "Atualizado em",
      accessor: (row: User) => (
        <span className="whitespace-nowrap tabular-nums">{formatDateTimeBR(row.updatedAt)}</span>
      ),
    },
    {
      header: "Criado em",
      accessor: (row: User) => (
        <span className="whitespace-nowrap tabular-nums">{formatDateTimeBR(row.createdAt)}</span>
      ),
    },
    {
      header: "Ações",
      accessor: (row: User) => (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => handleEdit(row)}>
            Editar
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setRoleUser(row)}>
            Role
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(row)}>
            {row.status === "ACTIVE" ? "Desativar" : "Ativar"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() => setDeleteUser(row)}
          >
            Excluir
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <CrudPageFactory
        title="Usuários"
        description="Gerencie contas administrativas, permissões e credenciais."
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
        emptyTitle="Nenhum usuário encontrado"
        emptyDescription="Crie um usuário administrativo para começar."
        emptyActionLabel="Criar usuário"
        onEmptyAction={handleCreate}
        page={meta?.page ?? 1}
        totalPages={meta?.totalPages ?? 1}
        onPageChange={setPage}
      />

      <UserFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        user={selectedUser}
      />

      <UserRoleDialog
        open={!!roleUser}
        onOpenChange={(open) => {
          if (!open) setRoleUser(null);
        }}
        user={roleUser}
      />

      <ConfirmDialog
        open={!!deleteUser}
        onOpenChange={() => setDeleteUser(null)}
        title="Excluir usuário"
        description={`Tem certeza que deseja remover "${deleteUser?.email ?? ""}"?`}
        confirmText="Excluir"
        cancelText="Cancelar"
        loading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
}
