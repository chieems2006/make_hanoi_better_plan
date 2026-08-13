import { Report, IReport } from '../models/Report';
import { Message } from '../models/Message';
import { Category } from '../models/Category';
import { Ward } from '../models/Ward';

export class ReportService {
  static async getMapReports(query: {
    west?: number;
    south?: number;
    east?: number;
    north?: number;
    status?: string;
    categories?: string[];
  }) {
    const filter: any = {};

    if (query.status && query.status !== 'all') {
      filter.status = query.status;
    }

    if (query.categories && query.categories.length > 0) {
      filter.categoryId = { $in: query.categories };
    }

    if (
      query.west !== undefined &&
      query.south !== undefined &&
      query.east !== undefined &&
      query.north !== undefined
    ) {
      filter['location.longitude'] = { $gte: query.west, $lte: query.east };
      filter['location.latitude'] = { $gte: query.south, $lte: query.north };
    }

    const reports = await Report.find(filter).lean();
    const categories = await Category.find().lean();
    const categoryMap = new Map(categories.map((c) => [c._id.toString(), c.name]));

    return reports.map((r: any) => ({
      ...r,
      id: r._id.toString(),
      categoryName: categoryMap.get(r.categoryId) || 'Khác',
      interestCount: r.interestedUserIds ? r.interestedUserIds.length : 0,
    }));
  }

  static async listReports(params: {
    page?: number;
    limit?: number;
    status?: string;
    categoryId?: string;
    wardId?: string;
    query?: string;
    myReportsUser?: string;
  }) {
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;
    const skip = (page - 1) * limit;

    const filter: any = {};

    if (params.myReportsUser) {
      filter['submittedBy.userId'] = params.myReportsUser;
    }

    if (params.status && params.status !== 'all') {
      filter.status = params.status;
    }

    if (params.categoryId && params.categoryId !== 'all') {
      filter.categoryId = params.categoryId;
    }

    if (params.wardId && params.wardId !== 'all') {
      filter.wardId = params.wardId;
    }

    if (params.query) {
      const regex = new RegExp(params.query, 'i');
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
      ...r,
      id: r._id.toString(),
      categoryName: categoryMap.get(r.categoryId) || 'Khác',
      wardName: wardMap.get(r.wardId) || 'Chưa xác định',
      interestCount: r.interestedUserIds ? r.interestedUserIds.length : 0,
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

  static async getById(id: string) {
    const report = await Report.findById(id).lean();
    if (!report) {
      const error: any = new Error('Không tìm thấy phản ánh.');
      error.statusCode = 404;
      throw error;
    }

    const [category, ward] = await Promise.all([
      Category.findById(report.categoryId).lean(),
      Ward.findById(report.wardId).lean(),
    ]);

    const repAny = report as any;
    return {
      ...repAny,
      id: repAny._id.toString(),
      categoryName: category ? category.name : 'Khác',
      wardName: ward ? ward.name : 'Chưa xác định',
      interestCount: repAny.interestedUserIds ? repAny.interestedUserIds.length : 0,
    };
  }

  static async createReport(
    payload: {
      title: string;
      description: string;
      categoryId: string;
      wardId: string;
      address: string;
      latitude: number;
      longitude: number;
      images?: Array<{ url: string; thumbnailUrl?: string; alt?: string }>;
    },
    user: { id: string; fullName: string; email: string; phone?: string }
  ) {
    const count = await Report.countDocuments();
    const code = `PA-${String(count + 1).padStart(5, '0')}`;

    const reportImages = (payload.images || []).map((img, idx) => ({
      id: `img_${Date.now()}_${idx}`,
      url: img.url,
      thumbnailUrl: img.thumbnailUrl || img.url,
      alt: img.alt || payload.title,
    }));

    const nowStr = new Date().toISOString();

    const newReport = await Report.create({
      code,
      title: payload.title,
      description: payload.description,
      categoryId: payload.categoryId,
      wardId: payload.wardId,
      address: payload.address,
      location: {
        latitude: payload.latitude,
        longitude: payload.longitude,
      },
      images: reportImages,
      status: 'pending',
      priority: 'medium',
      submittedBy: {
        userId: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
      },
      interestedUserIds: [user.id],
      progressPercent: 0,
      timeline: [
        {
          id: `evt_${Date.now()}`,
          type: 'submitted',
          actorName: user.fullName,
          actorRole: 'CITIZEN',
          note: 'Phản ánh mới được gửi lên hệ thống.',
          createdAt: nowStr,
        },
      ],
      version: 1,
    });

    return this.getById(newReport._id.toString());
  }

  static async toggleInterest(reportId: string, userId: string) {
    const report = await Report.findById(reportId);
    if (!report) {
      const error: any = new Error('Không tìm thấy phản ánh.');
      error.statusCode = 404;
      throw error;
    }

    const index = report.interestedUserIds.indexOf(userId);
    let isInterested = false;

    if (index > -1) {
      report.interestedUserIds.splice(index, 1);
      isInterested = false;
    } else {
      report.interestedUserIds.push(userId);
      isInterested = true;
    }

    await report.save();

    return {
      isInterested,
      interestCount: report.interestedUserIds.length,
    };
  }

  static async getMessages(reportId: string) {
    const messages = await Message.find({ reportId }).sort({ createdAt: 1 }).lean();
    return messages.map((m: any) => ({
      ...m,
      id: m._id.toString(),
    }));
  }

  static async addMessage(
    reportId: string,
    content: string,
    user: { id: string; fullName: string; role: string },
    isInternal = false
  ) {
    const message = await Message.create({
      reportId,
      senderId: user.id,
      senderName: user.fullName,
      senderRole: user.role,
      content,
      isInternal,
    });

    const msgJson = message.toJSON();
    return msgJson;
  }

  static async confirmResolution(
    reportId: string,
    action: 'confirm' | 'rework',
    note?: string,
    user?: { id: string; fullName: string; role: string }
  ) {
    const report = await Report.findById(reportId);
    if (!report) {
      const error: any = new Error('Không tìm thấy phản ánh.');
      error.statusCode = 404;
      throw error;
    }

    const nowStr = new Date().toISOString();

    if (action === 'confirm') {
      report.status = 'closed';
      report.timeline.push({
        id: `evt_${Date.now()}`,
        type: 'closed',
        actorName: user?.fullName || 'Người dân',
        actorRole: user?.role || 'CITIZEN',
        note: note || 'Người dân xác nhận kết quả xử lý thỏa đáng.',
        createdAt: nowStr,
      });
    } else {
      report.status = 'rework';
      report.timeline.push({
        id: `evt_${Date.now()}`,
        type: 'rework_requested',
        actorName: user?.fullName || 'Người dân',
        actorRole: user?.role || 'CITIZEN',
        note: note || 'Yêu cầu xử lý lại phản ánh.',
        createdAt: nowStr,
      });
    }

    report.version += 1;
    await report.save();

    return this.getById(report._id.toString());
  }
}
