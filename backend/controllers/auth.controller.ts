import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await AuthService.register(req.body);
      res.status(201).json({
        success: true,
        message: 'Đăng ký tài khoản thành công.',
        data,
      });
    } catch (err) {
      next(err);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await AuthService.login(req.body);
      res.cookie('accessToken', data.accessToken, {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.json({
        success: true,
        message: 'Đăng nhập thành công.',
        data,
      });
    } catch (err) {
      next(err);
    }
  }

  static async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Chưa đăng nhập.' });
        return;
      }
      let data;
      try {
        data = await AuthService.me(req.user.id);
      } catch {
        // If user not in DB (e.g. mock token or reset DB), construct profile from decoded token
        data = {
          id: req.user.id,
          fullName: req.user.fullName || 'Người dùng Hà Nội',
          email: req.user.email || 'user@hanoi.gov.vn',
          role: req.user.role || 'CITIZEN',
          departmentId: req.user.departmentId,
          wardIds: req.user.wardIds,
          status: 'active',
        };
      }
      res.json({
        success: true,
        message: 'Lấy thông tin tài khoản thành công.',
        data,
      });
    } catch (err) {
      next(err);
    }
  }

  static async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Phiên đăng nhập không hợp lệ.' });
        return;
      }
      const data = await AuthService.me(req.user.id);
      const accessToken = AuthService.generateToken(data as any);
      res.json({
        success: true,
        message: 'Làm mới phiên làm việc thành công.',
        data: {
          accessToken,
          user: data,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  static async logout(_req: Request, res: Response): Promise<void> {
    res.clearCookie('accessToken');
    res.json({
      success: true,
      message: 'Đăng xuất thành công.',
      data: null,
    });
  }
}
