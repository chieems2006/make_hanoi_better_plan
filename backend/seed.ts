import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './models/User';
import { Category } from './models/Category';
import { Ward } from './models/Ward';
import { Report } from './models/Report';

export async function seedInitialData(): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    console.log('Skipping database seeding: MongoDB is not connected.');
    return;
  }
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already seeded.');
      return;
    }

    console.log('Seeding initial MongoDB data...');

    // 1. Categories
    const categories = await Category.insertMany([
      { code: 'GT', name: 'Giao thông - Cầu đường', description: 'Ổ gà, rào chắn, biển báo hỏng', icon: 'traffic', slaHours: 24 },
      { code: 'MT', name: 'Môi trường - Rác thải', description: 'Rác thải tồn đọng, ô nhiễm tiếng ồn, nước thải', icon: 'trash', slaHours: 12 },
      { code: 'CS', name: 'Chiếu sáng công cộng', description: 'Đèn đường hỏng, mất điện chiếu sáng', icon: 'light', slaHours: 24 },
      { code: 'CN', name: 'Thoát nước - Ngập lụt', description: 'Cống nghẹt, ngập úng khi mưa lớn', icon: 'water', slaHours: 12 },
      { code: 'CX', name: 'Cây xanh - Công viên', description: 'Cây ngã gãy, cành cây che khuất tầm nhìn', icon: 'tree', slaHours: 24 },
      { code: 'TT', name: 'Trật tự đô thị', description: 'Lấn chiếm vỉa hè, đỗ xe sai quy định', icon: 'building', slaHours: 48 },
    ]);

    // 2. Wards
    const wards = await Ward.insertMany([
      { code: 'W01', name: 'Phường Tràng Tiền', district: 'Quận Hoàn Kiếm' },
      { code: 'W02', name: 'Phường Hàng Bạc', district: 'Quận Hoàn Kiếm' },
      { code: 'W03', name: 'Phường Điện Biên', district: 'Quận Ba Đình' },
      { code: 'W04', name: 'Phường Bách Khoa', district: 'Quận Hai Bà Trưng' },
      { code: 'W05', name: 'Phường Dịch Vọng', district: 'Quận Cầu Giấy' },
    ]);

    // 3. Users
    const hashedPasswordAdmin = await bcrypt.hash('admin123', 10);
    const hashedPasswordStaff = await bcrypt.hash('staff123', 10);
    const hashedPasswordUser = await bcrypt.hash('user123', 10);

    const adminUser = await User.create({
      fullName: 'Quản trị viên Hà Nội',
      email: 'admin@hanoi.gov.vn',
      password: hashedPasswordAdmin,
      role: 'ADMIN',
      status: 'active',
    });

    const staffUser = await User.create({
      fullName: 'Cán bộ Nguyễn Văn Bình',
      email: 'canbo@hanoi.gov.vn',
      password: hashedPasswordStaff,
      role: 'STAFF',
      departmentId: 'DEPT_GIAOTHONG',
      wardIds: [wards[0]._id.toString(), wards[1]._id.toString()],
      status: 'active',
    });

    const citizenUser = await User.create({
      fullName: 'Trần Thị Mai',
      email: 'nguoidan@gmail.com',
      password: hashedPasswordUser,
      role: 'CITIZEN',
      status: 'active',
    });

    // 4. Initial Reports
    await Report.create([
      {
        code: 'PA-00001',
        title: 'Ổ gà lớn gây nguy hiểm trước cửa số 12 Tràng Tiền',
        description: 'Ổ gà đường kính khoảng 50cm, sâu 10cm xuất hiện sau đợt mưa rào lớn, gây nguy hiểm cho xe máy qua lại ban đêm.',
        categoryId: categories[0]._id.toString(),
        wardId: wards[0]._id.toString(),
        address: '12 phố Tràng Tiền, Hoàn Kiếm, Hà Nội',
        location: { latitude: 21.0253, longitude: 105.8553 },
        images: [
          {
            id: 'img_1',
            url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
            alt: 'Ảnh ổ gà đường Tràng Tiền',
          },
        ],
        status: 'accepted',
        priority: 'high',
        submittedBy: {
          userId: citizenUser._id.toString(),
          fullName: citizenUser.fullName,
          email: citizenUser.email,
        },
        assignedDepartmentId: 'DEPT_GIAOTHONG',
        assignedTo: {
          userId: staffUser._id.toString(),
          fullName: staffUser.fullName,
        },
        dueAt: new Date(Date.now() + 86400000 * 2),
        interestedUserIds: [citizenUser._id.toString()],
        progressPercent: 20,
        timeline: [
          {
            id: 'evt_1',
            type: 'submitted',
            actorName: citizenUser.fullName,
            actorRole: 'CITIZEN',
            note: 'Phản ánh đã được gửi thành công.',
            createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
          },
          {
            id: 'evt_2',
            type: 'accepted',
            actorName: adminUser.fullName,
            actorRole: 'ADMIN',
            note: 'Đã tiếp nhận và giao Ban Quản lý Đô thị xử lý.',
            createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
          },
        ],
        version: 1,
      },
      {
        code: 'PA-00002',
        title: 'Rác thải bế tích tại góc phố Hàng Bạc',
        description: 'Túi rác sinh hoạt dồn đống lớn từ chiều qua chưa có xe thu gom, gây mùi hôi thối.',
        categoryId: categories[1]._id.toString(),
        wardId: wards[1]._id.toString(),
        address: 'Góc phố Hàng Bạc - Mã Mây, Hoàn Kiếm, Hà Nội',
        location: { latitude: 21.0336, longitude: 105.8532 },
        images: [
          {
            id: 'img_2',
            url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=800&q=80',
            alt: 'Ảnh rác thải',
          },
        ],
        status: 'pending',
        priority: 'medium',
        submittedBy: {
          userId: citizenUser._id.toString(),
          fullName: citizenUser.fullName,
          email: citizenUser.email,
        },
        interestedUserIds: [citizenUser._id.toString()],
        progressPercent: 0,
        timeline: [
          {
            id: 'evt_3',
            type: 'submitted',
            actorName: citizenUser.fullName,
            actorRole: 'CITIZEN',
            note: 'Phản ánh đã được gửi lên hệ thống.',
            createdAt: new Date().toISOString(),
          },
        ],
        version: 1,
      },
      {
        code: 'PA-00003',
        title: 'Đèn chiếu sáng công cộng tắt toàn bộ đoạn đường Điện Biên Phủ',
        description: 'Hệ thống đèn đường đoạn gần công viên Lê Nin bị tắt từ 19h tối qua.',
        categoryId: categories[2]._id.toString(),
        wardId: wards[2]._id.toString(),
        address: '28 Điện Biên Phủ, Ba Đình, Hà Nội',
        location: { latitude: 21.0312, longitude: 105.8398 },
        images: [
          {
            id: 'img_3',
            url: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=800&q=80',
            alt: 'Ảnh cột đèn chiếu sáng bị hư hỏng',
          },
        ],
        status: 'in_progress',
        priority: 'urgent',
        submittedBy: {
          userId: citizenUser._id.toString(),
          fullName: citizenUser.fullName,
          email: citizenUser.email,
        },
        assignedDepartmentId: 'DEPT_DIENLUC',
        assignedTo: {
          userId: staffUser._id.toString(),
          fullName: staffUser.fullName,
        },
        dueAt: new Date(Date.now() + 86400000),
        interestedUserIds: [citizenUser._id.toString()],
        progressPercent: 50,
        timeline: [
          {
            id: 'evt_4',
            type: 'in_progress',
            actorName: staffUser.fullName,
            actorRole: 'STAFF',
            note: 'Kỹ thuật viên đang kiểm tra trạm biến áp khu vực.',
            createdAt: new Date().toISOString(),
          },
        ],
        version: 1,
      },
    ]);

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Seeding error:', error);
  }
}
