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
  useCreateCustomer: () => ({ mutate: mocks.createMutate, isPending: false }),
  useUpdateCustomer: () => ({ mutate: mocks.updateMutate, isPending: false }),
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

import { CustomerFormDialog } from "../CustomerFormDialog";

describe("CustomerFormDialog", () => {
  beforeEach(() => {
    mocks.lookupMutate.mockReset();
    mocks.createMutate.mockReset();
    mocks.updateMutate.mockReset();
    mocks.toastSuccess.mockReset();
    mocks.toastError.mockReset();
  });

  it("campo celular e CEP aceitam apenas números e CPF aplica máscara", () => {
    render(<CustomerFormDialog open onOpenChange={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText("(00) 00000-0000"), {
      target: { value: "(11) 9a999-99b99" },
    });
    expect(screen.getByPlaceholderText("(00) 00000-0000")).toHaveValue("(11) 9999-9999");

    fireEvent.change(screen.getByPlaceholderText("000.000.000-00"), {
      target: { value: "123abc45678901" },
    });
    expect(screen.getByPlaceholderText("000.000.000-00")).toHaveValue("123.456.789-01");

    fireEvent.change(screen.getByPlaceholderText("00000-000"), {
      target: { value: "01001-000abc" },
    });
    expect(screen.getByPlaceholderText("00000-000")).toHaveValue("01001-000");
  });

  it("envia payload de create com cpf e celular somente números", async () => {
    render(<CustomerFormDialog open onOpenChange={vi.fn()} />);

    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "João" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "joao@email.com" } });
    fireEvent.change(screen.getByPlaceholderText("(00) 00000-0000"), {
      target: { value: "(11) 99999-8888" },
    });
    fireEvent.change(screen.getByPlaceholderText("000.000.000-00"), {
      target: { value: "123.456.789-01" },
    });
    fireEvent.change(screen.getByLabelText("Nascimento"), { target: { value: "1990-01-01" } });
    fireEvent.change(screen.getByPlaceholderText("00000-000"), { target: { value: "01001-000" } });
    fireEvent.change(screen.getByLabelText("Rua"), { target: { value: "Praca da Se" } });
    fireEvent.change(screen.getByLabelText("Número"), { target: { value: "100" } });
    fireEvent.change(screen.getByLabelText("Bairro"), { target: { value: "Se" } });
    fireEvent.change(screen.getByLabelText("Cidade"), { target: { value: "Sao Paulo" } });
    fireEvent.change(screen.getAllByRole("combobox")[0], { target: { value: "SP" } });

    const submitButton = screen.getByRole("button", { name: "Criar" });
    await waitFor(() => {
      expect(submitButton).toBeEnabled();
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mocks.createMutate).toHaveBeenCalled();
    });

    const payload = mocks.createMutate.mock.calls[0][0];
    expect(payload.cpf).toBe("12345678901");
    expect(payload.phone).toBe("11999998888");
    expect(payload.addresses[0].zipCode).toBe("01001000");
  });

  it("mantém submit desabilitado quando CPF está vazio", async () => {
    render(<CustomerFormDialog open onOpenChange={vi.fn()} />);

    const submitButton = screen.getByRole("button", { name: "Criar" });
    await waitFor(() => {
      expect(submitButton).toBeDisabled();
    });
    expect(mocks.createMutate).not.toHaveBeenCalled();
  });

  it("mostra toast amigável para duplicidade de CPF", async () => {
    mocks.createMutate.mockImplementation((_payload, handlers) => {
      handlers?.onError?.({ message: "Customer CPF already exists" });
    });

    render(<CustomerFormDialog open onOpenChange={vi.fn()} />);

    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "João" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "joao@email.com" } });
    fireEvent.change(screen.getByPlaceholderText("(00) 00000-0000"), {
      target: { value: "(11) 99999-8888" },
    });
    fireEvent.change(screen.getByPlaceholderText("000.000.000-00"), {
      target: { value: "123.456.789-01" },
    });
    fireEvent.change(screen.getByLabelText("Nascimento"), { target: { value: "1990-01-01" } });
    fireEvent.change(screen.getByPlaceholderText("00000-000"), { target: { value: "01001-000" } });
    fireEvent.change(screen.getByLabelText("Rua"), { target: { value: "Praca da Se" } });
    fireEvent.change(screen.getByLabelText("Número"), { target: { value: "100" } });
    fireEvent.change(screen.getByLabelText("Bairro"), { target: { value: "Se" } });
    fireEvent.change(screen.getByLabelText("Cidade"), { target: { value: "Sao Paulo" } });
    fireEvent.change(screen.getAllByRole("combobox")[0], { target: { value: "SP" } });

    const submitButton = screen.getByRole("button", { name: "Criar" });
    await waitFor(() => {
      expect(submitButton).toBeEnabled();
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith("CPF já cadastrado");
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

    render(<CustomerFormDialog open onOpenChange={vi.fn()} />);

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
