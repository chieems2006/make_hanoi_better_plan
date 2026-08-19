import { Report } from '../models/Report';
import { Category } from '../models/Category';
import { Ward } from '../models/Ward';
import { User } from '../models/User';
import { AuditLog } from '../models/AuditLog';

export class AdminService {
  static async getReports(query: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    categoryId?: string;
    wardId?: string;
    query?: string;
  }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter: any = {};

    if (query.status && query.status !== 'all') {
      filter.status = query.status;
    }

    if (query.priority && query.priority !== 'all') {
      filter.priority = query.priority;
    }

    if (query.categoryId && query.categoryId !== 'all') {
      filter.categoryId = query.categoryId;
    }

    if (query.wardId && query.wardId !== 'all') {
      filter.wardId = query.wardId;
    }

    if (query.query) {
      const regex = new RegExp(query.query, 'i');
      filter.$or = [{ title: regex }, { description: regex }, { code: regex }, { address: regex }];
    }

    const [items, total] = await Promise.all([
      Report.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Report.countDocuments(filter),
    ]);

    const categories = await Category.find().lean();
    const wards = await Ward.find().lean();
    const categoryMap = new Map(categories.map((c) => [c._id.toString(), c.name]));
    const wardMap = new Map(wards.map((w) => [w._id.toString(), w.name]));

    const mappedItems = items.map((r: any) => ({
      id: r._id.toString(),
      code: r.code,
      title: r.title,
      address: r.address,
      wardName: wardMap.get(r.wardId) || 'Chưa xác định',
      categoryName: categoryMap.get(r.categoryId) || 'Khác',
      status: r.status,
      priority: r.priority,
      interestCount: r.interestedUserIds ? r.interestedUserIds.length : 0,
      version: r.version || 1,
      submittedAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
    }));

    return {
      items: mappedItems,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async triageReport(
    reportId: string,
    payload: {
      action: 'accept' | 'reject' | 'duplicate';
      categoryId?: string;
      priority?: string;
      reason?: string;
      note?: string;
    },
    adminUser: { id: string; fullName: string }
  ) {
    const report = await Report.findById(reportId);
    if (!report) {
      const error: any = new Error('Không tìm thấy phản ánh.');
      error.statusCode = 404;
      throw error;
    }

    const nowStr = new Date().toISOString();

    if (payload.categoryId) report.categoryId = payload.categoryId;
    if (payload.priority) report.priority = payload.priority as any;

    if (payload.action === 'accept') {
      report.status = 'accepted';
      report.timeline.push({
        id: `evt_${Date.now()}`,
        type: 'accepted',
        actorName: adminUser.fullName,
        actorRole: 'ADMIN',
        note: payload.note || 'Phản ánh đã được tiếp nhận.',
        createdAt: nowStr,
      });
    } else if (payload.action === 'reject') {
      report.status = 'rejected';
      report.timeline.push({
        id: `evt_${Date.now()}`,
        type: 'rejected',
        actorName: adminUser.fullName,
        actorRole: 'ADMIN',
        note: payload.reason || payload.note || 'Phản ánh từ chối tiếp nhận.',
        createdAt: nowStr,
      });
    } else if (payload.action === 'duplicate') {
      report.status = 'duplicate';
      report.timeline.push({
        id: `evt_${Date.now()}`,
        type: 'duplicate',
        actorName: adminUser.fullName,
        actorRole: 'ADMIN',
        note: payload.note || 'Phản ánh bị trùng lặp.',
        createdAt: nowStr,
      });
    }

    report.version += 1;
    await report.save();

    await AuditLog.create({
      actorId: adminUser.id,
      actorName: adminUser.fullName,
      action: `triage_${payload.action}`,
      targetType: 'Report',
      targetId: reportId,
      details: payload,
    });

    return report.toJSON();
  }

  static async assignReport(
    reportId: string,
    payload: {
      assignedDepartmentId: string;
      assignedTo?: string;
      dueAt?: string;
      note?: string;
    },
    adminUser: { id: string; fullName: string }
  ) {
    const report = await Report.findById(reportId);
    if (!report) {
      const error: any = new Error('Không tìm thấy phản ánh.');
      error.statusCode = 404;
      throw error;
    }

    report.assignedDepartmentId = payload.assignedDepartmentId;
    if (payload.assignedTo) {
      const staffUser = await User.findById(payload.assignedTo);
      if (staffUser) {
        report.assignedTo = { userId: staffUser.id, fullName: staffUser.fullName };
      }
    }

    if (payload.dueAt) {
      report.dueAt = new Date(payload.dueAt);
    } else {
      report.dueAt = new Date(Date.now() + 86400000 * 2);
    }

    report.status = 'accepted';
    report.timeline.push({
      id: `evt_${Date.now()}`,
      type: 'assigned',
      actorName: adminUser.fullName,
      actorRole: 'ADMIN',
      note: payload.note || 'Phân công đơn vị/cán bộ xử lý.',
      createdAt: new Date().toISOString(),
    });
    report.version += 1;

    await report.save();

    await AuditLog.create({
      actorId: adminUser.id,
      actorName: adminUser.fullName,
      action: 'assign_report',
      targetType: 'Report',
      targetId: reportId,
      details: payload,
    });

    return report.toJSON();
  }

  static async getDashboardStats() {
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

  static async getUsers() {
    return User.find().select('-password').sort({ createdAt: -1 });
  }

  static async getAuditLogs() {
    return AuditLog.find().sort({ createdAt: -1 }).limit(100);
  }
}
