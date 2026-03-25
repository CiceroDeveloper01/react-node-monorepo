import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createMutate: vi.fn(),
  updateMutate: vi.fn(),
  lookupMutate: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("../hooks", () => ({
  useCreateSupplier: () => ({ mutate: mocks.createMutate, isPending: false }),
  useUpdateSupplier: () => ({ mutate: mocks.updateMutate, isPending: false }),
}));

vi.mock("@/features/address-lookup/hooks", () => ({
  useAddressLookup: () => ({
    mutate: mocks.lookupMutate,
    isPending: false,
    isError: false,
  }),
}));

vi.mock("sonner", () => ({
  toast: { success: mocks.toastSuccess, error: mocks.toastError },
}));

import { SupplierFormDialog } from "../SupplierFormDialog";

describe("SupplierFormDialog", () => {
  beforeEach(() => {
    mocks.lookupMutate.mockReset();
    mocks.createMutate.mockReset();
    mocks.updateMutate.mockReset();
    mocks.toastSuccess.mockReset();
    mocks.toastError.mockReset();
  });

  it("campo celular e CEP aceitam apenas números e CNPJ aplica máscara", () => {
    render(<SupplierFormDialog open onOpenChange={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText("(00) 00000-0000"), {
      target: { value: "(11) 9x999-99y99" },
    });
    expect(screen.getByPlaceholderText("(00) 00000-0000")).toHaveValue("(11) 9999-9999");

    fireEvent.change(screen.getByPlaceholderText("00.000.000/0000-00"), {
      target: { value: "11.222.333/0001-81abc" },
    });
    expect(screen.getByPlaceholderText("00.000.000/0000-00")).toHaveValue("11.222.333/0001-81");

    fireEvent.change(screen.getByPlaceholderText("00000-000"), {
      target: { value: "01001-000abc" },
    });
    expect(screen.getByPlaceholderText("00000-000")).toHaveValue("01001-000");
  });

  it("envia payload com cnpj e celular sem máscara", async () => {
    render(<SupplierFormDialog open onOpenChange={vi.fn()} />);

    fireEvent.change(screen.getByLabelText("Razão social"), { target: { value: "Fornecedor XPTO" } });
    fireEvent.change(screen.getByPlaceholderText("00.000.000/0000-00"), {
      target: { value: "11.222.333/0001-81" },
    });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "forn@email.com" } });
    fireEvent.change(screen.getByPlaceholderText("(00) 00000-0000"), {
      target: { value: "(11) 99999-8888" },
    });
    fireEvent.change(screen.getByPlaceholderText("00000-000"), { target: { value: "01001-000" } });
    fireEvent.change(screen.getByLabelText("Rua"), { target: { value: "Praca da Se" } });
    fireEvent.change(screen.getByLabelText("Número"), { target: { value: "100" } });
    fireEvent.change(screen.getByLabelText("Bairro"), { target: { value: "Se" } });
    fireEvent.change(screen.getByLabelText("Cidade"), { target: { value: "Sao Paulo" } });
    fireEvent.change(screen.getAllByRole("combobox")[0], { target: { value: "SP" } });
    fireEvent.change(screen.getByLabelText("PaymentTerm ID"), {
      target: { value: "11111111-1111-4111-8111-111111111111" },
    });

    const submitButton = screen.getByRole("button", { name: "Criar" });
    await waitFor(() => {
      expect(submitButton).toBeEnabled();
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mocks.createMutate).toHaveBeenCalled();
    });

    const payload = mocks.createMutate.mock.calls[0][0];
    expect(payload.cnpj).toBe("11222333000181");
    expect(payload.phone).toBe("11999998888");
    expect(payload.addresses[0].zipCode).toBe("01001000");
  });

  it("mantém submit desabilitado quando CNPJ está vazio", async () => {
    render(<SupplierFormDialog open onOpenChange={vi.fn()} />);

    const submitButton = screen.getByRole("button", { name: "Criar" });
    await waitFor(() => {
      expect(submitButton).toBeDisabled();
    });
    expect(mocks.createMutate).not.toHaveBeenCalled();
  });

  it("mostra toast amigável para duplicidade de CNPJ", async () => {
    mocks.createMutate.mockImplementation((_payload, handlers) => {
      handlers?.onError?.({ message: "Supplier CNPJ already exists" });
    });

    render(<SupplierFormDialog open onOpenChange={vi.fn()} />);

    fireEvent.change(screen.getByLabelText("Razão social"), { target: { value: "Fornecedor XPTO" } });
    fireEvent.change(screen.getByPlaceholderText("00.000.000/0000-00"), {
      target: { value: "11.222.333/0001-81" },
    });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "forn@email.com" } });
    fireEvent.change(screen.getByPlaceholderText("(00) 00000-0000"), {
      target: { value: "(11) 99999-8888" },
    });
    fireEvent.change(screen.getByPlaceholderText("00000-000"), { target: { value: "01001-000" } });
    fireEvent.change(screen.getByLabelText("Rua"), { target: { value: "Praca da Se" } });
    fireEvent.change(screen.getByLabelText("Número"), { target: { value: "100" } });
    fireEvent.change(screen.getByLabelText("Bairro"), { target: { value: "Se" } });
    fireEvent.change(screen.getByLabelText("Cidade"), { target: { value: "Sao Paulo" } });
    fireEvent.change(screen.getAllByRole("combobox")[0], { target: { value: "SP" } });
    fireEvent.change(screen.getByLabelText("PaymentTerm ID"), {
      target: { value: "11111111-1111-4111-8111-111111111111" },
    });

    const submitButton = screen.getByRole("button", { name: "Criar" });
    await waitFor(() => {
      expect(submitButton).toBeEnabled();
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith("CNPJ já cadastrado");
    });
  });

  it("abre modal de CEP, busca e preenche formulário ao selecionar opção", async () => {
    mocks.lookupMutate.mockImplementation((_payload, options) => {
      options?.onSuccess?.([
        {
          zipCode: "01001000",
          street: "Praca da Se",
          district: "Se",
          city: "Sao Paulo",
          state: "SP",
        },
      ]);
    });

    render(<SupplierFormDialog open onOpenChange={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Não sei meu CEP" }));
    expect(screen.getByText("Buscar CEP")).toBeInTheDocument();

    fireEvent.change(screen.getAllByRole("combobox")[1], { target: { value: "SP" } });
    fireEvent.change(screen.getByPlaceholderText("Ex.: Sao Paulo"), {
      target: { value: "Sao Paulo" },
    });
    fireEvent.change(screen.getByPlaceholderText("Ex.: Domingos"), {
      target: { value: "Domingos" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Buscar" }));

    await waitFor(() => {
      expect(screen.getByText("01001-000")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("01001-000"));

    expect(screen.getByPlaceholderText("00000-000")).toHaveValue("01001-000");
    expect(screen.getByDisplayValue("Praca da Se")).toBeInTheDocument();
  });
});
