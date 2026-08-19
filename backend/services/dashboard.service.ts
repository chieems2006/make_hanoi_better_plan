import { Report } from '../models/Report';

export class DashboardService {
  static async getStats() {
    const [totalReports, pending, inProgress, resolved] = await Promise.all([
      Report.countDocuments(),
      Report.countDocuments({ status: 'pending' }),
      Report.countDocuments({ status: 'in_progress' }),
      Report.countDocuments({ status: { $in: ['resolved', 'closed'] } }),
    ]);

    return {
      totalReports,
      pendingCount: pending,
      inProgressCount: inProgress,
      resolvedCount: resolved,
    };
  }
}
