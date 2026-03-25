import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

const mocks = vi.hoisted(() => ({
  useCustomers: vi.fn(),
  deleteMutate: vi.fn(),
}));

vi.mock("../hooks", () => ({
  useCustomers: mocks.useCustomers,
  useDeleteCustomer: () => ({ mutate: mocks.deleteMutate, isPending: false }),
  useCreateCustomer: () => ({ mutate: vi.fn(), isPending: false }),
  useUpdateCustomer: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock("@/shared/hooks/useDebounce", () => ({
  useDebounce: (value: string) => value,
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("@/components/address/CepLookupDialog", () => ({
  CepLookupDialog: () => null,
}));

import { CustomersPage } from "../CustomersPage";

describe("CustomersPage", () => {
  beforeEach(() => {
    mocks.useCustomers.mockReturnValue({
      data: {
        data: [
          {
            id: "cus-1",
            name: "João",
            email: "joao@email.com",
            phone: "11999999999",
            cpf: "12345678901",
            birthDate: "1990-01-01T00:00:00.000Z",
            addresses: [],
            createdAt: "2026-03-06T12:00:00.000Z",
            updatedAt: "2026-03-06T12:00:00.000Z",
          },
        ],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      },
      isLoading: false,
      isError: false,
      isFetching: false,
    });
  });

  it("renderiza listagem com nome+email e colunas essenciais", () => {
    render(<CustomersPage />);

    expect(screen.getByText("João")).toBeInTheDocument();
    expect(screen.getByText("joao@email.com")).toBeInTheDocument();
    expect(screen.getByText("CPF")).toBeInTheDocument();
    expect(screen.getByText("Celular")).toBeInTheDocument();
    expect(screen.getByText("Data de Criação")).toBeInTheDocument();
    expect(screen.queryByText("Email")).not.toBeInTheDocument();
    expect(screen.queryByText("Data de Última Alteração")).not.toBeInTheDocument();
    expect(screen.getByText("123.456.789-01")).toBeInTheDocument();
    expect(screen.getByText("(11) 99999-9999")).toBeInTheDocument();
  });

  it("mantém busca funcionando", () => {
    render(<CustomersPage />);

    fireEvent.change(screen.getByPlaceholderText("Buscar..."), {
      target: { value: "joao" },
    });

    expect(mocks.useCustomers).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: "joao" }),
    );
  });

  it("executa exclusão", () => {
    render(<CustomersPage />);

    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Excluir" })[1]);

    expect(mocks.deleteMutate).toHaveBeenCalledWith("cus-1", expect.any(Object));
  });
});
