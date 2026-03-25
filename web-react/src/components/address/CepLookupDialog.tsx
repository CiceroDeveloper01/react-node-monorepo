import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { brazilStates } from "@/shared/constants/brazilStates";
import { formatZipCode } from "@/shared/utils/inputMasks";

import { useAddressLookup } from "@/features/address-lookup/hooks";
import {
  addressLookupSchema,
  type AddressLookupFormValues,
} from "@/features/address-lookup/schemas";
import type { AddressLookupItem } from "@/features/address-lookup/types";

type CepLookupDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (item: AddressLookupItem) => void;
};

export function CepLookupDialog({ open, onOpenChange, onSelect }: CepLookupDialogProps) {
  const [results, setResults] = useState<AddressLookupItem[]>([]);

  const searchMutation = useAddressLookup();

  const form = useForm<AddressLookupFormValues>({
    resolver: zodResolver(addressLookupSchema),
    defaultValues: {
      state: "",
      city: "",
      street: "",
    },
  });

  function handleSearch() {
    form.handleSubmit((values) => {
      searchMutation.mutate(values, {
        onSuccess: (response) => setResults(response),
      });
    })();
  }

  function handleClose() {
    onOpenChange(false);
    form.reset({ state: "", city: "", street: "" });
    setResults([]);
  }

  function handleSelect(item: AddressLookupItem) {
    onSelect(item);
    handleClose();
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => (nextOpen ? onOpenChange(true) : handleClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Buscar CEP</DialogTitle>
          <DialogDescription>
            Preencha estado, cidade e rua para buscar endereços.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-3">
          <div className="space-y-1">
            <label className="text-sm font-medium">Estado</label>
            <Controller
              control={form.control}
              name="state"
              render={({ field }) => (
                <select
                  value={field.value}
                  onChange={field.onChange}
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="">Selecione</option>
                  {brazilStates.map((stateItem) => (
                    <option key={stateItem.value} value={stateItem.value}>
                      {stateItem.label}
                    </option>
                  ))}
                </select>
              )}
            />
            {form.formState.errors.state ? (
              <p className="text-xs text-red-500">{form.formState.errors.state.message}</p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Cidade</label>
            <Input {...form.register("city")} placeholder="Ex.: Sao Paulo" />
            {form.formState.errors.city ? (
              <p className="text-xs text-red-500">{form.formState.errors.city.message}</p>
            ) : null}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Rua</label>
            <Input {...form.register("street")} placeholder="Ex.: Domingos" />
            {form.formState.errors.street ? (
              <p className="text-xs text-red-500">{form.formState.errors.street.message}</p>
            ) : null}
          </div>
        </div>

        <div className="max-h-56 space-y-2 overflow-auto rounded-md border p-2">
          {searchMutation.isPending ? <p className="p-2 text-sm text-slate-500">Buscando...</p> : null}
          {searchMutation.isError ? (
            <p className="p-2 text-sm text-red-500">Erro ao buscar endereços.</p>
          ) : null}
          {!searchMutation.isPending && results.length === 0 ? (
            <p className="p-2 text-sm text-slate-500">Nenhum resultado encontrado.</p>
          ) : null}
          {results.map((item) => (
            <button
              key={`${item.zipCode}-${item.street}`}
              type="button"
              onClick={() => handleSelect(item)}
              className="w-full rounded-md border p-2 text-left text-sm hover:bg-slate-50"
            >
              <p className="font-medium">{formatZipCode(item.zipCode)}</p>
              <p>{item.street}</p>
              <p className="text-slate-500">
                {item.district} - {item.city}/{item.state}
              </p>
            </button>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Fechar</Button>
          <Button onClick={handleSearch} disabled={searchMutation.isPending}>Buscar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
