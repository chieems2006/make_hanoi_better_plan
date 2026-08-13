import { Report } from '../models/Report';
import { Category } from '../models/Category';

export class StaffService {
  static async getTasks(
    userId: string,
    query: {
      page?: number;
      limit?: number;
      status?: string;
      priority?: string;
      due?: string;
    }
  ) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter: any = {
      $or: [{ 'assignedTo.userId': userId }, { status: { $in: ['accepted', 'in_progress', 'rework'] } }],
    };

    if (query.status && query.status !== 'all') {
      filter.status = query.status;
    }

    if (query.priority && query.priority !== 'all') {
      filter.priority = query.priority;
    }

    const [items, total] = await Promise.all([
      Report.find(filter).sort({ dueAt: 1, createdAt: -1 }).skip(skip).limit(limit).lean(),
      Report.countDocuments(filter),
    ]);

    const categories = await Category.find().lean();
    const categoryMap = new Map(categories.map((c) => [c._id.toString(), c.name]));

    const tasks = items.map((r: any) => ({
      id: r._id.toString(),
      code: r.code,
      title: r.title,
      address: r.address,
      categoryName: categoryMap.get(r.categoryId) || 'Khác',
      priority: r.priority,
      status: r.status,
      dueAt: r.dueAt ? r.dueAt.toISOString() : new Date(Date.now() + 86400000 * 2).toISOString(),
      progressPercent: r.progressPercent || 0,
      version: r.version || 1,
      coverImage: r.images && r.images.length > 0 ? r.images[0] : undefined,
    }));

    return {
      items: tasks,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async startProcessing(reportId: string, user: { id: string; fullName: string }) {
    const report = await Report.findById(reportId);
    if (!report) {
      const error: any = new Error('Không tìm thấy nhiệm vụ.');
      error.statusCode = 404;
      throw error;
    }

    report.status = 'in_progress';
    report.progressPercent = Math.max(report.progressPercent, 10);
    report.assignedTo = { userId: user.id, fullName: user.fullName };
    report.timeline.push({
      id: `evt_${Date.now()}`,
      type: 'in_progress',
      actorName: user.fullName,
      actorRole: 'STAFF',
      note: 'Cán bộ bắt đầu thực hiện xử lý sự cố.',
      createdAt: new Date().toISOString(),
    });
    report.version += 1;

    await report.save();
    return report.toJSON();
  }

  static async updateProgress(
    reportId: string,
    payload: { progressNote: string; progressPercent?: number },
    user: { id: string; fullName: string }
  ) {
    const report = await Report.findById(reportId);
    if (!report) {
      const error: any = new Error('Không tìm thấy nhiệm vụ.');
      error.statusCode = 404;
      throw error;
    }

    if (payload.progressPercent !== undefined) {
      report.progressPercent = payload.progressPercent;
    }

    report.timeline.push({
      id: `evt_${Date.now()}`,
      type: 'progress_updated',
      actorName: user.fullName,
      actorRole: 'STAFF',
      note: payload.progressNote,
      createdAt: new Date().toISOString(),
    });
    report.version += 1;

    await report.save();
    return report.toJSON();
  }

  static async resolveReport(
    reportId: string,
    payload: {
      actionTaken: string;
      resultSummary: string;
      afterImages?: Array<{ url: string; thumbnailUrl?: string; alt?: string }>;
    },
    user: { id: string; fullName: string }
  ) {
    const report = await Report.findById(reportId);
    if (!report) {
      const error: any = new Error('Không tìm thấy nhiệm vụ.');
      error.statusCode = 404;
      throw error;
    }

    const nowStr = new Date().toISOString();

    report.status = 'resolved';
    report.progressPercent = 100;
    report.resolution = {
      actionTaken: payload.actionTaken,
      resultSummary: payload.resultSummary,
      afterImages: (payload.afterImages || []).map((img, idx) => ({
        id: `img_after_${Date.now()}_${idx}`,
        url: img.url,
        thumbnailUrl: img.thumbnailUrl || img.url,
        alt: img.alt || 'Ảnh kết quả xử lý',
      })),
      resolvedAt: nowStr,
    };

    report.timeline.push({
      id: `evt_${Date.now()}`,
      type: 'resolved',
      actorName: user.fullName,
      actorRole: 'STAFF',
      note: `Đã hoàn thành xử lý: ${payload.resultSummary}`,
      createdAt: nowStr,
    });
    report.version += 1;

    await report.save();
    return report.toJSON();
  }
}
