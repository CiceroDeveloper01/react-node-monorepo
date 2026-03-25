import { DashboardSummary } from '../../domain/entities/dashboard-summary.entity';

export interface DashboardSummaryRepositoryPort {
  getSummary(): Promise<DashboardSummary>;
}
