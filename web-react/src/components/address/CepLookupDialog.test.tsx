import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";

const mocks = vi.hoisted(() => ({
  mutate: vi.fn(),
  isPending: false,
  isError: false,
}));

vi.mock("@/features/address-lookup/hooks", () => ({
  useAddressLookup: () => ({
    mutate: mocks.mutate,
    isPending: mocks.isPending,
    isError: mocks.isError,
  }),
}));

import { CepLookupDialog } from "./CepLookupDialog";

describe("CepLookupDialog", () => {
  beforeEach(() => {
    mocks.mutate.mockReset();
  });

  it("renderiza combo de estados e valida campos obrigatórios", async () => {
    render(<CepLookupDialog open onOpenChange={vi.fn()} onSelect={vi.fn()} />);

    expect(screen.getByRole("option", { name: "Sao Paulo" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Buscar" }));

    expect(await screen.findByText("Estado é obrigatório")).toBeInTheDocument();
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("chama backend quando formulário é válido e permite selecionar resultado", async () => {
    const onSelect = vi.fn();

    mocks.mutate.mockImplementation((payload, options) => {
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

    render(<CepLookupDialog open onOpenChange={vi.fn()} onSelect={onSelect} />);

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "SP" } });
    fireEvent.change(screen.getByPlaceholderText("Ex.: Sao Paulo"), {
      target: { value: "Sao Paulo" },
    });
    fireEvent.change(screen.getByPlaceholderText("Ex.: Domingos"), {
      target: { value: "Domingos" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Buscar" }));

    await waitFor(() =>
      expect(mocks.mutate).toHaveBeenCalledWith(
        { state: "SP", city: "Sao Paulo", street: "Domingos" },
        expect.any(Object),
      ),
    );

    await waitFor(() => {
      expect(screen.getByText("01001-000")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("01001-000"));

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ zipCode: "01001000", city: "Sao Paulo" }),
    );
  });
});
