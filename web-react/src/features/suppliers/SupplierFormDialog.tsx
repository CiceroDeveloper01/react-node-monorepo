import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { FormDialogFactory } from "@/components/crud/FormDialogFactory";
import { CepLookupDialog } from "@/components/address/CepLookupDialog";
import { MaskedInput } from "@/components/forms/MaskedInput";
import { Input } from "@/components/ui/input";
import { formatCnpj, formatPhone, formatZipCode } from "@/shared/utils/inputMasks";
import { formatDateTimeBR } from "@/shared/utils/date";
import { brazilStates } from "@/shared/constants/brazilStates";
import { onlyDigits } from "@/shared/utils/onlyDigits";

import { supplierSchema, type SupplierFormValues } from "./schemas";
import { useCreateSupplier, useUpdateSupplier } from "./hooks";
import type { Supplier } from "./types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplier?: Supplier | null;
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

export function SupplierFormDialog({ open, onOpenChange, supplier }: Props) {
  const createMutation = useCreateSupplier();
  const updateMutation = useUpdateSupplier();

  const [zipLookupOpen, setZipLookupOpen] = useState(false);

  const isEditing = !!supplier;
  const loading = createMutation.isPending || updateMutation.isPending;

  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      companyName: "",
      cnpj: "",
      email: "",
      website: "",
      phone: "",
      accountManager: "",
      addresses: [emptyAddress],
      supplierPaymentTerms: [{ paymentTermId: "" }],
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (supplier) {
      const primaryAddress = supplier.addresses[0] ?? emptyAddress;
      const firstPaymentTerm = supplier.supplierPaymentTerms[0] ?? { paymentTermId: "" };

      form.reset({
        companyName: supplier.companyName,
        cnpj: supplier.cnpj,
        email: supplier.email,
        website: supplier.website ?? "",
        phone: supplier.phone,
        accountManager: supplier.accountManager ?? "",
        addresses: [
          {
            zipCode: primaryAddress.zipCode,
            street: primaryAddress.street,
            number: primaryAddress.number,
            complement: primaryAddress.complement ?? "",
            district: primaryAddress.district,
            city: primaryAddress.city,
            state: primaryAddress.state,
          },
        ],
        supplierPaymentTerms: [firstPaymentTerm],
      });
      return;
    }

    form.reset({
      companyName: "",
      cnpj: "",
      email: "",
      website: "",
      phone: "",
      accountManager: "",
      addresses: [emptyAddress],
      supplierPaymentTerms: [{ paymentTermId: "" }],
    });
  }, [supplier, form, open]);

  function handleSubmit() {
    form.handleSubmit((values) => {
      const payload = {
        ...values,
        cnpj: onlyDigits(values.cnpj),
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

        if (message.toLowerCase().includes("cnpj") && message.toLowerCase().includes("exists")) {
          toast.error("CNPJ já cadastrado");
          return;
        }

        toast.error(fallbackMessage);
      }

      if (isEditing && supplier) {
        updateMutation.mutate(
          { id: supplier.id, payload },
          {
            onSuccess: () => {
              toast.success("Fornecedor atualizado com sucesso");
              onOpenChange(false);
            },
            onError: (error) => handleSubmitError(error, "Erro ao atualizar fornecedor"),
          },
        );
        return;
      }

      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success("Fornecedor criado com sucesso");
          onOpenChange(false);
        },
        onError: (error) => handleSubmitError(error, "Erro ao criar fornecedor"),
      });
    })();
  }

  return (
    <>
      <FormDialogFactory
        open={open}
        onOpenChange={onOpenChange}
        title={isEditing ? "Editar fornecedor" : "Novo fornecedor"}
        description="Informe os dados da empresa e termos de pagamento."
        onSubmit={handleSubmit}
        submitLabel={isEditing ? "Salvar" : "Criar"}
        loading={loading}
        disableSubmit={!form.formState.isValid}
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="supplier-company-name">Razão social</label>
            <Input id="supplier-company-name" {...form.register("companyName")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">CNPJ</label>
            <Controller
              control={form.control}
              name="cnpj"
              render={({ field }) => (
                <MaskedInput
                  value={field.value}
                  onValueChange={field.onChange}
                  format={formatCnpj}
                  maxLength={14}
                  placeholder="00.000.000/0000-00"
                />
              )}
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="supplier-email">Email</label>
            <Input id="supplier-email" {...form.register("email")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Website</label>
            <Input {...form.register("website")} />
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
            <label className="text-sm font-medium">Gestor da conta</label>
            <Input {...form.register("accountManager")} />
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
            <label className="text-sm font-medium" htmlFor="supplier-street">Rua</label>
            <Input id="supplier-street" {...form.register("addresses.0.street")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="supplier-number">Número</label>
            <Input id="supplier-number" {...form.register("addresses.0.number")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="supplier-district">Bairro</label>
            <Input id="supplier-district" {...form.register("addresses.0.district")} />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="supplier-city">Cidade</label>
            <Input id="supplier-city" {...form.register("addresses.0.city")} />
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

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="supplier-payment-term-id">PaymentTerm ID</label>
          <Input id="supplier-payment-term-id" {...form.register("supplierPaymentTerms.0.paymentTermId")} />
        </div>

        {isEditing && supplier ? (
          <div className="rounded-md border bg-slate-50 p-3 text-xs text-slate-600">
            <p>Criado em: {formatDateTimeBR(supplier.createdAt)}</p>
            <p>Atualizado em: {formatDateTimeBR(supplier.updatedAt)}</p>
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
