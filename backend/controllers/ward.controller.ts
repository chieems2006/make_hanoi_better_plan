import { Request, Response, NextFunction } from 'express';
import { WardService } from '../services/ward.service';

export class WardController {
  static async getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const wards = await WardService.getAll();
      res.json({
        success: true,
        message: 'Lấy danh sách phường/xã thành công.',
        data: wards,
      });
    } catch (err) {
      next(err);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ward = await WardService.create(req.body);
      res.status(201).json({
        success: true,
        message: 'Tạo phường/xã thành công.',
        data: ward,
      });
    } catch (err) {
      next(err);
    }
  }
}
