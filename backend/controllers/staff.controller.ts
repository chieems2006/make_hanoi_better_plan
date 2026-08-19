import { Request, Response, NextFunction } from 'express';
import { StaffService } from '../services/staff.service';

export class StaffController {
  static async getTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
        return;
      }
      const result = await StaffService.getTasks(req.user.id, {
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        status: req.query.status as string,
        priority: req.query.priority as string,
        due: req.query.due as string,
      });
      res.json({
        success: true,
        message: 'Lấy danh sách nhiệm vụ thành công.',
        data: result.items,
        meta: result.meta,
      });
    } catch (err) {
      next(err);
    }
  }

  static async startProcessing(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
        return;
      }
      const report = await StaffService.startProcessing(req.params.id, req.user);
      res.json({
        success: true,
        message: 'Đã bắt đầu xử lý nhiệm vụ.',
        data: report,
      });
    } catch (err) {
      next(err);
    }
  }

  static async updateProgress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
        return;
      }
      const report = await StaffService.updateProgress(req.params.id, req.body, req.user);
      res.json({
        success: true,
        message: 'Cập nhật tiến độ thành công.',
        data: report,
      });
    } catch (err) {
      next(err);
    }
  }

  static async resolveReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
        return;
      }
      const report = await StaffService.resolveReport(req.params.id, req.body, req.user);
      res.json({
        success: true,
        message: 'Nhiệm vụ đã được đánh dấu hoàn thành.',
        data: report,
      });
    } catch (err) {
      next(err);
    }
  }
}
