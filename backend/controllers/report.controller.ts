import { Request, Response, NextFunction } from 'express';
import { ReportService } from '../services/report.service';

export class ReportController {
  static async getMapReports(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const west = req.query.west ? Number(req.query.west) : undefined;
      const south = req.query.south ? Number(req.query.south) : undefined;
      const east = req.query.east ? Number(req.query.east) : undefined;
      const north = req.query.north ? Number(req.query.north) : undefined;
      const status = req.query.status as string;
      const categoriesStr = req.query.categories as string;
      const categories = categoriesStr ? categoriesStr.split(',') : undefined;

      const reports = await ReportService.getMapReports({ west, south, east, north, status, categories });
      res.json({
        success: true,
        message: 'Lấy dữ liệu bản đồ thành công.',
        data: reports,
      });
    } catch (err) {
      next(err);
    }
  }

  static async listReports(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await ReportService.listReports({
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        status: req.query.status as string,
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

  static async getMyReports(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
        return;
      }
      const result = await ReportService.listReports({
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        status: req.query.status as string,
        myReportsUser: req.user.id,
      });
      res.json({
        success: true,
        message: 'Lấy phản ánh cá nhân thành công.',
        data: result.items,
        meta: result.meta,
      });
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const report = await ReportService.getById(req.params.id);
      res.json({
        success: true,
        message: 'Lấy chi tiết phản ánh thành công.',
        data: report,
      });
    } catch (err) {
      next(err);
    }
  }

  static async createReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user || {
        id: `guest_${Date.now()}`,
        fullName: req.body.citizenName || req.body.fullName || 'Người dân Hà Nội',
        email: req.body.citizenEmail || req.body.email || 'citizen@hanoi.gov.vn',
        phone: req.body.citizenPhone || req.body.phone || '0988 123 456',
        role: 'CITIZEN' as const,
      };
      const report = await ReportService.createReport(req.body, user);
      res.status(201).json({
        success: true,
        message: 'Gửi phản ánh thành công.',
        data: report,
      });
    } catch (err) {
      next(err);
    }
  }

  static async toggleInterest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
        return;
      }
      const result = await ReportService.toggleInterest(req.params.id, req.user.id);
      res.json({
        success: true,
        message: result.isInterested ? 'Đã quan tâm phản ánh này.' : 'Bỏ quan tâm phản ánh.',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  static async getMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const messages = await ReportService.getMessages(req.params.id);
      res.json({
        success: true,
        message: 'Lấy bình luận thành công.',
        data: messages,
      });
    } catch (err) {
      next(err);
    }
  }

  static async addMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
        return;
      }
      const message = await ReportService.addMessage(
        req.params.id,
        req.body.content,
        req.user,
        req.body.isInternal || false
      );
      res.status(201).json({
        success: true,
        message: 'Thêm thảo luận thành công.',
        data: message,
      });
    } catch (err) {
      next(err);
    }
  }

  static async confirmResolution(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { action, note } = req.body;
      const report = await ReportService.confirmResolution(
        req.params.id,
        action || 'confirm',
        note,
        req.user
      );
      res.json({
        success: true,
        message: 'Cập nhật xác nhận kết quả thành công.',
        data: report,
      });
    } catch (err) {
      next(err);
    }
  }
}
