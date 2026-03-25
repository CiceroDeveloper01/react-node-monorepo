import { DashboardSummaryOutputDto } from '../dto/dashboard-summary-output.dto';

export interface DashboardServicePort {
  getSummary(): Promise<DashboardSummaryOutputDto>;
  refreshSummaryCache(): Promise<DashboardSummaryOutputDto>;
}
