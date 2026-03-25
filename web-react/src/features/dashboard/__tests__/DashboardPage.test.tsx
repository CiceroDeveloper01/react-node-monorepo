import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";

const mocks = vi.hoisted(() => ({
  useDashboardSummary: vi.fn(),
}));

vi.mock("../hooks", () => ({
  useDashboardSummary: mocks.useDashboardSummary,
}));

import { DashboardPage } from "../DashboardPage";

describe("DashboardPage", () => {
  beforeEach(() => {
    mocks.useDashboardSummary.mockReturnValue({
      data: {
        categoriesCount: 8,
        customersCount: 152,
        suppliersCount: 23,
        productsCount: 64,
        recentCustomers: [
          {
            id: "cus-1",
            name: "Joao da Silva",
            email: "joao@email.com",
            createdAt: "2026-03-07T00:06:41.085Z",
          },
        ],
        recentProducts: [
          {
            id: "pro-1",
            name: "Notebook",
            categoryName: "Computadores",
            createdAt: "2026-03-07T00:06:41.085Z",
          },
        ],
      },
      isLoading: false,
      isError: false,
    });
  });

  it("renderiza métricas e atalhos rápidos", () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Categories")).toBeInTheDocument();
    expect(screen.getByText("Customers")).toBeInTheDocument();
    expect(screen.getByText("Suppliers")).toBeInTheDocument();
    expect(screen.getByText("Products")).toBeInTheDocument();
    expect(screen.getByText("152")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /New Category/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /New Customer/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /New Supplier/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /New Product/i })).toBeInTheDocument();
  });

  it("renderiza atividade recente", () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(screen.getByText("Recent Customers")).toBeInTheDocument();
    expect(screen.getByText("Joao da Silva")).toBeInTheDocument();
    expect(screen.getByText("joao@email.com")).toBeInTheDocument();

    expect(screen.getByText("Recent Products")).toBeInTheDocument();
    expect(screen.getByText("Notebook")).toBeInTheDocument();
    expect(screen.getByText("Computadores")).toBeInTheDocument();
  });

  it("renderiza loading state dos cards", () => {
    mocks.useDashboardSummary.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(screen.getAllByText("Open module")).toHaveLength(4);
  });
});
