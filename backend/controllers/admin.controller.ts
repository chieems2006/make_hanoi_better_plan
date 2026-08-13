import { Request, Response, NextFunction } from 'express';
import { AdminService } from '../services/admin.service';

export class AdminController {
  static async getReports(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AdminService.getReports({
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        status: req.query.status as string,
        priority: req.query.priority as string,
        categoryId: req.query.categoryId as string,
        wardId: req.query.wardId as string,
        query: req.query.query as string,
      });
      res.json({
        success: true,
        message: 'Lấy danh sách phản ánh thành công.',
        data: result.items,
        meta: result.meta,
      });
    } catch (err) {
      next(err);
    }
  }

  static async triageReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
        return;
      }
      const report = await AdminService.triageReport(req.params.id, req.body, req.user);
      res.json({
        success: true,
        message: 'Duyệt phản ánh thành công.',
        data: report,
      });
    } catch (err) {
      next(err);
    }
  }

  static async assignReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
        return;
      }
      const report = await AdminService.assignReport(req.params.id, req.body, req.user);
      res.json({
        success: true,
        message: 'Phân công phản ánh thành công.',
        data: report,
      });
    } catch (err) {
      next(err);
    }
  }

  static async getDashboardStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await AdminService.getDashboardStats();
      res.json({
        success: true,
        message: 'Lấy thống kê thành công.',
        data: stats,
      });
    } catch (err) {
      next(err);
    }
  }

  static async getUsers(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await AdminService.getUsers();
      res.json({
        success: true,
        message: 'Lấy danh sách người dùng thành công.',
        data: users,
      });
    } catch (err) {
      next(err);
    }
  }

  static async getAuditLogs(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const logs = await AdminService.getAuditLogs();
      res.json({
        success: true,
        message: 'Lấy nhật ký hệ thống thành công.',
        data: logs,
      });
    } catch (err) {
      next(err);
    }
  }
}
