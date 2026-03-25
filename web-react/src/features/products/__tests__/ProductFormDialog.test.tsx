import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createMutate: vi.fn(),
  updateMutate: vi.fn(),
}));

vi.mock("../hooks", () => ({
  useCreateProduct: () => ({ mutate: mocks.createMutate, isPending: false }),
  useUpdateProduct: () => ({ mutate: mocks.updateMutate, isPending: false }),
  useCategoryOptions: () => ({
    options: [
      { value: "cat-1", label: "Eletronicos" },
      { value: "cat-2", label: "Informatica" },
    ],
    isLoading: false,
    isError: false,
  }),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import { ProductFormDialog } from "../ProductFormDialog";

describe("ProductFormDialog", () => {
  beforeEach(() => {
    mocks.createMutate.mockReset();
    mocks.updateMutate.mockReset();
  });

  it("renderiza campo Categoria como combo e nao renderiza SKU/Preço", () => {
    render(<ProductFormDialog open onOpenChange={vi.fn()} />);

    expect(screen.getByText("Categoria")).toBeInTheDocument();
    expect(screen.queryByText("CategoryId")).not.toBeInTheDocument();
    expect(screen.queryByText("SKU")).not.toBeInTheDocument();
    expect(screen.queryByText("Preço")).not.toBeInTheDocument();

    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(select).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Eletronicos" })).toBeInTheDocument();
  });

  it("envia categoryId no payload sem sku e sem price", async () => {
    render(<ProductFormDialog open onOpenChange={vi.fn()} />);

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Produto Teste" } });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "cat-2" } });

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Criar" })).not.toBeDisabled(),
    );

    fireEvent.click(screen.getByRole("button", { name: "Criar" }));

    await waitFor(() =>
      expect(mocks.createMutate).toHaveBeenCalledWith(
        { name: "Produto Teste", categoryId: "cat-2" },
        expect.any(Object),
      ),
    );

    const payload = mocks.createMutate.mock.calls[0][0];
    expect(payload).not.toHaveProperty("sku");
    expect(payload).not.toHaveProperty("price");
  });

  it("preenche categoryId na edição a partir de product.category.categoryId", async () => {
    render(
      <ProductFormDialog
        open
        onOpenChange={vi.fn()}
        product={{
          id: "pro-1",
          name: "Notebook",
          category: { categoryId: "cat-1", name: "Eletronicos" },
          createdAt: "2026-03-06T12:00:00.000Z",
          updatedAt: "2026-03-06T12:00:00.000Z",
        }}
      />,
    );

    await waitFor(() => {
      expect(screen.getByRole("textbox")).toHaveValue("Notebook");
      expect(screen.getByRole("combobox")).toHaveValue("cat-1");
    });

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Notebook Pro" } });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "cat-2" } });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Salvar" })).not.toBeDisabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(mocks.updateMutate).toHaveBeenCalledWith(
        {
          id: "pro-1",
          payload: { name: "Notebook Pro", categoryId: "cat-2" },
        },
        expect.any(Object),
      ),
    );
  });
});
