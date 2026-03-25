import type { DashboardServiceContract } from "@/services/contracts";

export const dashboardApi = {
  getSummary(service: DashboardServiceContract) {
    return service.getSummary();
  },
};
