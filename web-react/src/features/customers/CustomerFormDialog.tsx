import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { FormDialogFactory } from "@/components/crud/FormDialogFactory";
import { CepLookupDialog } from "@/components/address/CepLookupDialog";
import { MaskedInput } from "@/components/forms/MaskedInput";
import { Input } from "@/components/ui/input";
import { formatCpf, formatPhone, formatZipCode } from "@/shared/utils/inputMasks";
import { formatDateTimeBR } from "@/shared/utils/date";
import { brazilStates } from "@/shared/constants/brazilStates";
import { onlyDigits } from "@/shared/utils/onlyDigits";

import { customerSchema, type CustomerFormValues } from "./schemas";
import { useCreateCustomer, useUpdateCustomer } from "./hooks";
import type { Customer } from "./types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer | null;
};

const emptyAddress = {
  zipCode: "",
  street: "",
  number: "",
  complement: "",
  district: "",
  city: "",
  state: "",
};

export function CustomerFormDialog({ open, onOpenChange, customer }: Props) {
  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();

  const [zipLookupOpen, setZipLookupOpen] = useState(false);

  const isEditing = !!customer;
  const loading = createMutation.isPending || updateMutation.isPending;

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      cpf: "",
      birthDate: "",
      addresses: [emptyAddress],
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (customer) {
      const primaryAddress = customer.addresses[0] ?? emptyAddress;
      form.reset({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        cpf: customer.cpf ?? "",
        birthDate: customer.birthDate.slice(0, 10),
        addresses: [
          {
            zipCode: primaryAddress.zipCode ?? "",
            street: primaryAddress.street ?? "",
            number: primaryAddress.number ?? "",
            complement: primaryAddress.complement ?? "",
            district: primaryAddress.district ?? "",
            city: primaryAddress.city ?? "",
            state: primaryAddress.state ?? "",
          },
        ],
      });
      return;
    }

    form.reset({
      name: "",
      email: "",
      phone: "",
      cpf: "",
      birthDate: "",
      addresses: [emptyAddress],
    });
  }, [customer, form, open]);

  function handleSubmit() {
    form.handleSubmit((values) => {
      const payload = {
        ...values,
        cpf: onlyDigits(values.cpf),
        phone: onlyDigits(values.phone),
        addresses: values.addresses.map((address) => ({
          ...address,
          zipCode: onlyDigits(address.zipCode),
        })),
      };

      function handleSubmitError(error: unknown, fallbackMessage: string) {
        const message =
          typeof error === "object" && error !== null && "message" in error
            ? String((error as { message?: unknown }).message ?? "")
            : "";

        if (message.toLowerCase().includes("cpf") && message.toLowerCase().includes("exists")) {
          toast.error("CPF já cadastrado");
          return;
        }

        toast.error(fallbackMessage);
      }

      if (isEditing && customer) {
        updateMutation.mutate(
          { id: customer.id, payload },
          {
            onSuccess: () => {
              toast.success("Cliente atualizado com sucesso");
              onOpenChange(false);
            },
            onError: (error) => handleSubmitError(error, "Erro ao atualizar cliente"),
          },
        );
        return;
      }

      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success("Cliente criado com sucesso");
          onOpenChange(false);
        },
        onError: (error) => handleSubmitError(error, "Erro ao criar cliente"),
      });
    })();
  }

  return (
    <>
      <FormDialogFactory
        open={open}
        onOpenChange={onOpenChange}
        title={isEditing ? "Editar cliente" : "Novo cliente"}
        description="Preencha os dados principais e endereço inicial."
        onSubmit={handleSubmit}
        submitLabel={isEditing ? "Salvar" : "Criar"}
        loading={loading}
        disableSubmit={!form.formState.isValid}
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="customer-name">Nome</label>
            <Input id="customer-name" {...form.register("name")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="customer-email">Email</label>
            <Input id="customer-email" {...form.register("email")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Celular</label>
            <Controller
              control={form.control}
              name="phone"
              render={({ field }) => (
                <MaskedInput
                  value={field.value}
                  onValueChange={field.onChange}
                  format={formatPhone}
                  maxLength={11}
                  placeholder="(00) 00000-0000"
                />
              )}
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">CPF</label>
            <Controller
              control={form.control}
              name="cpf"
              render={({ field }) => (
                <MaskedInput
                  value={field.value}
                  onValueChange={field.onChange}
                  format={formatCpf}
                  maxLength={11}
                  placeholder="000.000.000-00"
                />
              )}
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="customer-birth-date">Nascimento</label>
            <Input id="customer-birth-date" type="date" {...form.register("birthDate")} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">CEP</label>
              <button
                type="button"
                className="text-xs text-slate-600 underline"
                onClick={() => setZipLookupOpen(true)}
              >
                Não sei meu CEP
              </button>
            </div>
            <Controller
              control={form.control}
              name="addresses.0.zipCode"
              render={({ field }) => (
                <MaskedInput
                  value={field.value}
                  onValueChange={field.onChange}
                  format={formatZipCode}
                  maxLength={8}
                  placeholder="00000-000"
                />
              )}
            />
          </div>
          <div className="space-y-1 col-span-2">
            <label className="text-sm font-medium" htmlFor="customer-street">Rua</label>
            <Input id="customer-street" {...form.register("addresses.0.street")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="customer-number">Número</label>
            <Input id="customer-number" {...form.register("addresses.0.number")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Complemento</label>
            <Input {...form.register("addresses.0.complement")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="customer-district">Bairro</label>
            <Input id="customer-district" {...form.register("addresses.0.district")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="customer-city">Cidade</label>
            <Input id="customer-city" {...form.register("addresses.0.city")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Estado</label>
            <select
              {...form.register("addresses.0.state")}
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">Selecione</option>
              {brazilStates.map((stateItem) => (
                <option key={stateItem.value} value={stateItem.value}>
                  {stateItem.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isEditing && customer ? (
          <div className="rounded-md border bg-slate-50 p-3 text-xs text-slate-600">
            <p>Criado em: {formatDateTimeBR(customer.createdAt)}</p>
            <p>Atualizado em: {formatDateTimeBR(customer.updatedAt)}</p>
          </div>
        ) : null}
      </FormDialogFactory>

      <CepLookupDialog
        open={zipLookupOpen}
        onOpenChange={setZipLookupOpen}
        onSelect={(item) => {
          form.setValue("addresses.0.zipCode", item.zipCode, { shouldValidate: true });
          form.setValue("addresses.0.street", item.street, { shouldValidate: true });
          form.setValue("addresses.0.district", item.district, { shouldValidate: true });
          form.setValue("addresses.0.city", item.city, { shouldValidate: true });
          form.setValue("addresses.0.state", item.state, { shouldValidate: true });
        }}
      />
    </>
  );
}
