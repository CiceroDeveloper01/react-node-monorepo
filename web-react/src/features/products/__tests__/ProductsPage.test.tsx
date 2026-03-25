import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

const mocks = vi.hoisted(() => ({
  useProducts: vi.fn(),
  deleteMutate: vi.fn(),
}));

vi.mock("../hooks", () => ({
  useProducts: mocks.useProducts,
  useDeleteProduct: () => ({ mutate: mocks.deleteMutate, isPending: false }),
  useCreateProduct: () => ({ mutate: vi.fn(), isPending: false }),
  useUpdateProduct: () => ({ mutate: vi.fn(), isPending: false }),
  useCategoryOptions: () => ({
    options: [{ value: "cat-1", label: "Eletronicos" }],
    isLoading: false,
    isError: false,
  }),
}));

vi.mock("@/shared/hooks/useDebounce", () => ({
  useDebounce: (value: string) => value,
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import { ProductsPage } from "../ProductsPage";

describe("ProductsPage", () => {
  beforeEach(() => {
    mocks.useProducts.mockReturnValue({
      data: {
        data: [
          {
            id: "pro-1",
            name: "Produto XPTO",
            category: {
              categoryId: "cat-1",
              name: "Eletronicos",
            },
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

  it("renderiza listagem sem SKU e sem Preço", () => {
    render(<ProductsPage />);

    expect(screen.getByText("Produto XPTO")).toBeInTheDocument();
    expect(screen.getByText("Eletronicos")).toBeInTheDocument();
    expect(screen.getByText("Produto")).toBeInTheDocument();
    expect(screen.getByText("Data de Criação")).toBeInTheDocument();
    expect(screen.getByText("Data de Última Alteração")).toBeInTheDocument();
    expect(screen.queryByText("SKU")).not.toBeInTheDocument();
    expect(screen.queryByText("Preço")).not.toBeInTheDocument();
  });

  it("executa exclusão", () => {
    render(<ProductsPage />);

    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Excluir" })[1]);

    expect(mocks.deleteMutate).toHaveBeenCalledWith("pro-1", expect.any(Object));
  });
});
