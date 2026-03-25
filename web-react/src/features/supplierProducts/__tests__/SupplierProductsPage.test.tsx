import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi } from "vitest";

const mocks = vi.hoisted(() => ({
  useSupplierProducts: vi.fn(),
  deleteMutate: vi.fn(),
  preferredMutate: vi.fn(),
}));

vi.mock("../hooks", () => ({
  useSupplierProducts: mocks.useSupplierProducts,
  useDeleteSupplierProduct: () => ({ mutate: mocks.deleteMutate, isPending: false }),
  useMarkPreferredSupplierProduct: () => ({ mutate: mocks.preferredMutate, isPending: false }),
  useCreateSupplierProduct: () => ({ mutate: vi.fn(), isPending: false }),
  useUpdateSupplierProduct: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import { SupplierProductsPage } from "../SupplierProductsPage";

describe("SupplierProductsPage", () => {
  beforeEach(() => {
    mocks.useSupplierProducts.mockReturnValue({
      data: [
        {
          supplierId: "sup-1",
          productId: "pro-1",
          productName: "Produto XPTO",
          cost: 19.9,
          leadTimeDays: 3,
          minOrderQty: 10,
          supplierSku: "SUP-001",
          isPreferred: false,
        },
      ],
      isLoading: false,
      isError: false,
      isFetching: false,
    });
  });

  function renderPage() {
    return render(
      <MemoryRouter initialEntries={["/suppliers/sup-1/products"]}>
        <Routes>
          <Route path="/suppliers/:supplierId/products" element={<SupplierProductsPage />} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it("renderiza catálogo", () => {
    renderPage();

    expect(screen.getByText("Produto XPTO")).toBeInTheDocument();
    expect(screen.getByText("SUP-001")).toBeInTheDocument();
  });

  it("marca preferred e remove vínculo", () => {
    renderPage();

    fireEvent.click(screen.getByRole("button", { name: "Marcar" }));
    expect(mocks.preferredMutate).toHaveBeenCalledWith("pro-1", expect.any(Object));

    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Excluir" })[1]);
    expect(mocks.deleteMutate).toHaveBeenCalledWith("pro-1", expect.any(Object));
  });
});
