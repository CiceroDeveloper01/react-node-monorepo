import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createMutate: vi.fn(),
  updateMutate: vi.fn(),
}));

vi.mock("../hooks", () => ({
  useCreateCategory: () => ({ mutate: mocks.createMutate, isPending: false }),
  useUpdateCategory: () => ({ mutate: mocks.updateMutate, isPending: false }),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import { CategoryFormDialog } from "../CategoryFormDialog";

describe("CategoryFormDialog", () => {
  it("cria categoria", async () => {
    render(<CategoryFormDialog open onOpenChange={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText("Digite o nome da categoria"), {
      target: { value: "Bebidas" },
    });

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Criar" })).not.toBeDisabled(),
    );

    fireEvent.click(screen.getByRole("button", { name: "Criar" }));

    await waitFor(() =>
      expect(mocks.createMutate).toHaveBeenCalledWith(
        { name: "Bebidas" },
        expect.any(Object),
      ),
    );
  });

  it("edita categoria", async () => {
    render(
      <CategoryFormDialog
        open
        onOpenChange={vi.fn()}
        category={{
          id: "cat-1",
          name: "Antigo",
          createdAt: "2026-03-06T12:00:00.000Z",
          updatedAt: "2026-03-06T12:00:00.000Z",
        }}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText("Digite o nome da categoria"), {
      target: { value: "Novo" },
    });

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Salvar" })).not.toBeDisabled(),
    );

    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(mocks.updateMutate).toHaveBeenCalledWith(
        { id: "cat-1", payload: { name: "Novo" } },
        expect.any(Object),
      ),
    );
  });
});
