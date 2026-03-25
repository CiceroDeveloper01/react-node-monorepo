import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

const mocks = vi.hoisted(() => ({
  useCategories: vi.fn(),
  deleteMutate: vi.fn(),
}));

vi.mock("../hooks", () => ({
  useCategories: mocks.useCategories,
  useDeleteCategory: () => ({ mutate: mocks.deleteMutate, isPending: false }),
  useCreateCategory: () => ({ mutate: vi.fn(), isPending: false }),
  useUpdateCategory: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock("@/shared/hooks/useDebounce", () => ({
  useDebounce: (value: string) => value,
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

import { CategoriesPage } from "../CategoriesPage";

describe("CategoriesPage", () => {
  beforeEach(() => {
    mocks.useCategories.mockReturnValue({
      data: {
        data: [
          {
            id: "cat-1",
            name: "Eletrônicos",
            createdAt: "2026-03-06T12:00:00.000Z",
            updatedAt: "2026-03-06T12:00:00.000Z",
          },
        ],
        meta: { page: 1, limit: 10, total: 1, totalPages: 2 },
      },
      isLoading: false,
      isError: false,
      isFetching: false,
    });
  });

  it("renderiza listagem, busca e paginação", () => {
    render(<CategoriesPage />);

    expect(screen.getByText("Eletrônicos")).toBeInTheDocument();
    expect(screen.getByText("Data de Criação")).toBeInTheDocument();
    expect(screen.getByText("Data de Última Alteração")).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText("Buscar...");
    fireEvent.change(searchInput, { target: { value: "ele" } });
    expect(searchInput).toHaveValue("ele");

    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));

    expect(mocks.useCategories).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 2 }),
    );
  });

  it("executa exclusão", () => {
    render(<CategoriesPage />);

    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Excluir" })[1]);

    expect(mocks.deleteMutate).toHaveBeenCalledWith("cat-1", expect.any(Object));
  });
});
