import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { JWT_SECRET } from '../middlewares/auth.middleware';

export class AuthService {
  static generateToken(user: IUser): string {
    return jwt.sign(
      {
        id: user.id || user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        departmentId: user.departmentId,
        wardIds: user.wardIds,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  static async register(payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    consentAccepted?: boolean;
  }) {
    const existing = await User.findOne({ email: payload.email.toLowerCase() });
    if (existing) {
      const error: any = new Error('Email này đã được đăng ký.');
      error.statusCode = 400;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(payload.password, 10);
    const user = await User.create({
      fullName: payload.fullName,
      email: payload.email.toLowerCase(),
      phone: payload.phone,
      password: hashedPassword,
      role: 'CITIZEN',
      status: 'active',
      consentAccepted: payload.consentAccepted ?? true,
    });

    const accessToken = this.generateToken(user);
    const userJson = user.toJSON();

    return {
      user: userJson,
      accessToken,
    };
  }

  static async login(payload: { email: string; password: string }) {
    const user = await User.findOne({ email: payload.email.toLowerCase() });
    if (!user) {
      const error: any = new Error('Email hoặc mật khẩu không chính xác.');
      error.statusCode = 401;
      throw error;
    }

    const isValid = await bcrypt.compare(payload.password, user.password || '');
    if (!isValid) {
      const error: any = new Error('Email hoặc mật khẩu không chính xác.');
      error.statusCode = 401;
      throw error;
    }

    if (user.status === 'locked' || user.status === 'inactive') {
      const error: any = new Error('Tài khoản đã bị khóa hoặc tạm ngưng.');
      error.statusCode = 403;
      throw error;
    }

    const accessToken = this.generateToken(user);
    const userJson = user.toJSON();

    return {
      accessToken,
      user: userJson,
    };
  }

  static async me(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      const error: any = new Error('Không tìm thấy người dùng.');
      error.statusCode = 401;
      throw error;
    }
    return user.toJSON();
  }
}
