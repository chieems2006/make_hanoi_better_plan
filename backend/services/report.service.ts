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
    let report: any = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      report = await Report.findById(id).lean();
    }
    if (!report) {
      report = await Report.findOne({ $or: [{ code: id }, { _id: id }] }).lean();
    }
    if (!report) {
      const error: any = new Error('Không tìm thấy phản ánh.');
      error.statusCode = 404;
      throw error;
    }

    let category: any = null;
    if (report.categoryId) {
      if (mongoose.Types.ObjectId.isValid(report.categoryId)) {
        category = await Category.findById(report.categoryId).lean();
      }
      if (!category) {
        category = await Category.findOne({ $or: [{ code: report.categoryId }, { name: new RegExp(report.categoryId, 'i') }] }).lean();
      }
    }

    let ward: any = null;
    if (report.wardId) {
      if (mongoose.Types.ObjectId.isValid(report.wardId)) {
        ward = await Ward.findById(report.wardId).lean();
      }
      if (!ward) {
        ward = await Ward.findOne({ $or: [{ code: report.wardId }, { name: new RegExp(report.wardId, 'i') }] }).lean();
      }
    }

    return {
      ...report,
      id: report._id.toString(),
      categoryName: category ? category.name : (report.categoryId || 'Hạ tầng đô thị'),
      wardName: ward ? ward.name : (report.wardId || 'Hà Nội'),
      interestCount: report.interestedUserIds ? report.interestedUserIds.length : 0,
    };
  }

  static async createReport(
    payload: any,
    user: { id: string; fullName: string; email: string; phone?: string; role?: string }
  ) {
    // Parse location coordinates
    let lat = Number(payload.latitude);
    let lng = Number(payload.longitude);
    if ((!lat || !lng) && payload.location) {
      try {
        const loc = typeof payload.location === 'string' ? JSON.parse(payload.location) : payload.location;
        if (loc && Array.isArray(loc.coordinates) && loc.coordinates.length >= 2) {
          lng = Number(loc.coordinates[0]);
          lat = Number(loc.coordinates[1]);
        }
      } catch {
        // ignore parse error
      }
    }
    if (!lat || isNaN(lat)) lat = 21.0278;
    if (!lng || isNaN(lng)) lng = 105.8342;

    // Parse address
    let address = payload.address || payload.formattedAddress;
    if (!address && payload.locationMeta) {
      try {
        const meta = typeof payload.locationMeta === 'string' ? JSON.parse(payload.locationMeta) : payload.locationMeta;
        address = meta.formattedAddress;
      } catch {
        // ignore
      }
    }
    if (!address) address = `Khu vực tọa độ (${lat.toFixed(4)}, ${lng.toFixed(4)}), Hà Nội`;

    // Resolve Category
    let categoryId = payload.categoryId || '';
    if (categoryId) {
      let cat: any = null;
      if (mongoose.Types.ObjectId.isValid(categoryId)) {
        cat = await Category.findById(categoryId).lean();
      }
      if (!cat) {
        cat = await Category.findOne({ $or: [{ code: categoryId }, { name: new RegExp(categoryId, 'i') }] }).lean();
      }
      if (cat) {
        categoryId = cat._id.toString();
      }
    }
    if (!categoryId) {
      const firstCat = await Category.findOne().lean();
      if (firstCat) categoryId = firstCat._id.toString();
      else categoryId = 'CAT_DEFAULT';
    }

    // Resolve Ward
    let wardId = payload.wardId || payload.wardName || '';
    if (wardId) {
      let w: any = null;
      if (mongoose.Types.ObjectId.isValid(wardId)) {
        w = await Ward.findById(wardId).lean();
      }
      if (!w) {
        w = await Ward.findOne({ $or: [{ code: wardId }, { name: new RegExp(wardId, 'i') }, { district: new RegExp(wardId, 'i') }] }).lean();
      }
      if (w) {
        wardId = w._id.toString();
      }
    }
    if (!wardId) {
      const firstWard = await Ward.findOne().lean();
      if (firstWard) wardId = firstWard._id.toString();
      else wardId = 'WARD_DEFAULT';
    }

    // Process images
    let rawImages = payload.images || [];
    if (typeof rawImages === 'string') {
      try {
        rawImages = JSON.parse(rawImages);
      } catch {
        rawImages = [rawImages];
      }
    }
    if (!Array.isArray(rawImages)) rawImages = [rawImages];

    const reportImages = rawImages.map((img: any, idx: number) => {
      if (typeof img === 'string') {
        return {
          id: `img_${Date.now()}_${idx}`,
          url: img,
          thumbnailUrl: img,
          alt: payload.title || 'Ảnh hiện trạng phản ánh',
        };
      }
      return {
        id: img.id || `img_${Date.now()}_${idx}`,
        url: img.url || img.path || 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80',
        thumbnailUrl: img.thumbnailUrl || img.url,
        alt: img.alt || payload.title || 'Ảnh hiện trạng phản ánh',
      };
    });

    if (reportImages.length === 0) {
      reportImages.push({
        id: `img_${Date.now()}_0`,
        url: 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80',
        thumbnailUrl: 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80',
        alt: payload.title || 'Ảnh hiện trạng phản ánh',
      });
    }

    const count = await Report.countDocuments();
    const code = `HN-2026-${String(count + 125).padStart(5, '0')}`;
    const nowStr = new Date().toISOString();

    const newReport = await Report.create({
      code,
      title: payload.title || 'Phản ánh hạ tầng đô thị Hà Nội',
      description: payload.description || 'Mô tả hiện trạng sự cố cần xử lý.',
      categoryId,
      wardId,
      address,
      location: {
        latitude: lat,
        longitude: lng,
      },
      images: reportImages,
      status: 'pending',
      priority: payload.reportedSeverity === 'high' ? 'urgent' : payload.reportedSeverity === 'low' ? 'low' : 'medium',
      submittedBy: {
        userId: user.id,
        fullName: user.fullName || 'Người dân Hà Nội',
        email: user.email || 'citizen@hanoi.gov.vn',
        phone: user.phone || '0988 123 456',
      },
      interestedUserIds: [user.id],
      progressPercent: 0,
      timeline: [
        {
          id: `evt_${Date.now()}`,
          type: 'submitted',
          actorName: user.fullName || 'Người dân',
          actorRole: user.role || 'CITIZEN',
          note: 'Phản ánh mới được gửi lên hệ thống HANOI GUARD.',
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
