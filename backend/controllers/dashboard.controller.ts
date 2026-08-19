import { Request, Response, NextFunction } from 'express';
import { DashboardService } from '../services/dashboard.service';

export class DashboardController {
  static async getStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await DashboardService.getStats();
      res.json({
        success: true,
        message: 'Lấy thống kê bảng điều khiển thành công.',
        data: stats,
      });
    } catch (err) {
      next(err);
    }
  }
}
