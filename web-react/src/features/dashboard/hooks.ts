import { useQuery } from "@tanstack/react-query";
import { useServices } from "@/services";
import { dashboardApi } from "./api";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  summary: ["dashboard", "summary"] as const,
};

export function useDashboardSummary() {
  const { dashboardService } = useServices();

  return useQuery({
    queryKey: dashboardKeys.summary,
    queryFn: () => dashboardApi.getSummary(dashboardService),
  });
}
