import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

const mocks = vi.hoisted(() => ({
  useSuppliers: vi.fn(),
  deleteMutate: vi.fn(),
}));

vi.mock("../hooks", () => ({
  useSuppliers: mocks.useSuppliers,
  useDeleteSupplier: () => ({ mutate: mocks.deleteMutate, isPending: false }),
  useCreateSupplier: () => ({ mutate: vi.fn(), isPending: false }),
  useUpdateSupplier: () => ({ mutate: vi.fn(), isPending: false }),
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

import { SuppliersPage } from "../SuppliersPage";

describe("SuppliersPage", () => {
  beforeEach(() => {
    mocks.useSuppliers.mockReturnValue({
      data: {
        data: [
          {
            id: "sup-1",
            companyName: "Fornecedor XPTO",
            cnpj: "11222333000181",
            email: "fornecedor@email.com",
            website: "",
            phone: "11999999999",
            accountManager: "Maria",
            addresses: [],
            supplierPaymentTerms: [{ paymentTermId: "11111111-1111-4111-8111-111111111111" }],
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

  it("renderiza listagem com celular e auditoria", () => {
    render(<SuppliersPage />);

    expect(screen.getByText("Fornecedor XPTO")).toBeInTheDocument();
    expect(screen.getByText("Celular")).toBeInTheDocument();
    expect(screen.getByText("Data de Criação")).toBeInTheDocument();
    expect(screen.getByText("Data de Última Alteração")).toBeInTheDocument();
    expect(screen.getByText("11.222.333/0001-81")).toBeInTheDocument();
  });

  it("executa exclusão", () => {
    render(<SuppliersPage />);

    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Excluir" })[1]);

    expect(mocks.deleteMutate).toHaveBeenCalledWith("sup-1", expect.any(Object));
  });
});
