import { apiClient } from "@/lib/apiClient";
import type { DashboardSummary } from "@/features/dashboard/types";
import type { DashboardServiceContract } from "./contracts";

export const dashboardService: DashboardServiceContract = {
  getSummary() {
    return apiClient.get<DashboardSummary>("/dashboard/summary");
  },
};
