import type { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { queryClient } from "../lib/queryClient";
import { ServicesProvider } from "@/services";
import { AuthProvider } from "@/features/auth/context";

type Props = {
  children: ReactNode;
};

export function AppProviders({ children }: Props) {
  return (
    <ServicesProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          {children}
          <Toaster richColors closeButton />
        </AuthProvider>
      </QueryClientProvider>
    </ServicesProvider>
  );
}
