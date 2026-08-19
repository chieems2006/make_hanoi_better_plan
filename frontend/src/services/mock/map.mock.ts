import type { CategorySummary, ReportImage, StoryReport } from '@/types/report.types';
import { getReportImage } from '@/constants/admin-report-images';

export const mapCategories: CategorySummary[] = [
  { id: 'roads', code: 'ROADS', name: 'Đường, vỉa hè', color: '#D97736', icon: 'road' },
  { id: 'lighting', code: 'LIGHTING', name: 'Chiếu sáng', color: '#B77900', icon: 'lightbulb' },
  { id: 'trees', code: 'TREES', name: 'Cây xanh', color: '#438A66', icon: 'tree' },
  { id: 'drainage', code: 'DRAINAGE', name: 'Thoát nước', color: '#357CA5', icon: 'water' },
  { id: 'sanitation', code: 'SANITATION', name: 'Vệ sinh', color: '#765A87', icon: 'trash' },
  { id: 'order', code: 'URBAN_ORDER', name: 'Trật tự đô thị', color: '#A62B34', icon: 'warning' },
];

function image(stage: ReportImage['stage'], url: string, alt: string, day: number): ReportImage {
  return {
    id: `${stage}-${day}-${Math.random().toString(36).substring(7)}`,
    stage,
    url,
    alt,
    createdAt: `2026-08-${String(day).padStart(2, '0')}T08:30:00.000Z`,
  };
}

// 11 Real Hanoi Urban Problem Photos (Exact filenames from user upload)
export const SAMPLE_PROBLEM_IMAGES = {
  dotruocngo: '/sample-images/dotruocngo.webp',
  caychetamnhin: '/sample-images/caychetamnhin.jpg',
  oga: '/sample-images/oga.jpg',
  lanchiem: '/sample-images/lanchiem.jpg',
  denduonghong: '/sample-images/denduonghong.webp',
  denbihong: '/sample-images/denbihong.jpg',
  bairac: '/sample-images/bairac.jpg',
  napho: '/sample-images/napho.webp',
  chebienbao: '/sample-images/chebienbao.webp',
  gachviahe: '/sample-images/gachviahe.webp',
  nguyentrairain: '/sample-images/nguyentrairain.webp',
};

export const initialMapReports: StoryReport[] = [
  // 1. Đỗ xe bịt lối đi chung trong ngõ (dotruocngo)
  {
    id: 'report-dotruocngo',
    code: 'HN-2026-00101',
    title: 'Ô tô đỗ chắn toàn bộ lối đi ngõ dân sinh',
    summary: 'Xe ô tô màu trắng mang biển số 12A đỗ ngang lối ra vào ngõ nhỏ số 01-04, chắn hoàn toàn lối đi lại của người dân và phương tiện xe máy.',
    address: 'Ngõ 12A Phố Kim Mã, Ba Đình, Hà Nội',
    ward: 'Ba Đình',
    category: mapCategories[5], // Trật tự đô thị
    interestCount: 54,
    isInterested: false,
    priority: 'urgent',
    status: 'in_progress',
    isVerified: true,
    publicLocation: { lat: 21.0315, lng: 105.8210 },
    coverImage: { url: SAMPLE_PROBLEM_IMAGES.dotruocngo, alt: 'Ô tô trắng 12A đỗ bịt lối đi chung trong ngõ hẹp' },
    updatedAt: '2026-08-14T07:15:00.000Z',
    version: 3,
    allowedActions: ['toggle_interest', 'send_message'],
    images: [
      image('before', SAMPLE_PROBLEM_IMAGES.dotruocngo, 'Hiện trạng xe ô tô đỗ bịt lối đi chung trong ngõ nhỏ', 14),
    ],
    events: [
      { id: 'e101-1', label: 'Đã tiếp nhận', detail: 'Tiếp nhận thông tin phản ánh xe dừng đỗ trái phép cản trở giao thông ngõ xóm.', occurredAt: '2026-08-14T07:20:00.000Z', actorRole: 'ADMIN' },
      { id: 'e101-2', label: 'Đang xử lý', detail: 'Công an Phường và Tổ Trật tự Đô thị đang liên hệ chủ xe và lập biên bản điều xe cẩu giải phóng lối đi.', occurredAt: '2026-08-14T07:45:00.000Z', actorRole: 'STAFF' },
    ],
    messages: [
      { id: 'm101-1', author: 'Nguyễn Văn Hùng (Cư dân nhà số 04)', authorRole: 'CITIZEN', content: 'Xe 12A này đỗ từ sáng sớm bịt kín cả ngõ, cả chục nhà không dắt được xe máy đi làm, học sinh phải trèo qua khe hẹp để đi học.', createdAt: '2026-08-14T07:18:00.000Z', visibility: 'public' },
      { id: 'm101-2', author: 'Quản trị viên Ba Đình', authorRole: 'ADMIN', content: 'Đã tiếp nhận phản ánh khẩn. Chuyển ngay Đội CSGT - Trật tự Công an Quận Ba Đình phối hợp UBND Phường xử lý dứt điểm.', createdAt: '2026-08-14T07:25:00.000Z', visibility: 'public' },
      { id: 'm101-3', author: 'Cán bộ Lê Tuấn Anh', authorRole: 'STAFF', content: 'Tổ công tác đã có mặt tại ngõ 12A, đang tra cứu số điện thoại đăng kiểm chủ xe để yêu cầu di dời và lập biên bản phạt hành chính.', createdAt: '2026-08-14T07:50:00.000Z', visibility: 'public' },
    ],
  },

  // 2. Cỏ dại che khuất tầm nhìn vòng xuyến (caychetamnhin)
  {
    id: 'report-caychetamnhin',
    code: 'HN-2026-00102',
    title: 'Bụi cỏ dại mọc cao che khuất tầm nhìn vòng xuyến',
    summary: 'Cỏ dại và cây bụi trên dải phân cách vòng xuyến mọc cao hơn 1.5m, che khuất hoàn toàn tầm quan sát của xe rẽ góc cua, dễ xảy ra va chạm.',
    address: 'Vòng xuyến KĐT Ngoại Giao Đoàn, Bắc Từ Liêm, Hà Nội',
    ward: 'Bắc Từ Liêm',
    category: mapCategories[2], // Cây xanh
    interestCount: 38,
    isInterested: false,
    priority: 'medium',
    status: 'accepted',
    isVerified: true,
    publicLocation: { lat: 21.0620, lng: 105.7985 },
    coverImage: { url: SAMPLE_PROBLEM_IMAGES.caychetamnhin, alt: 'Cỏ dại mọc rậm rạp che tầm nhìn tại vòng xuyến' },
    updatedAt: '2026-08-13T10:00:00.000Z',
    version: 2,
    allowedActions: ['toggle_interest', 'send_message'],
    images: [
      image('before', SAMPLE_PROBLEM_IMAGES.caychetamnhin, 'Bụi cỏ dại vươn cao che mất phương tiện đi từ hướng đối diện', 13),
    ],
    events: [
      { id: 'e102-1', label: 'Đã tiếp nhận', detail: 'Đã chuyển phiếu công tác cho Công ty Công viên Cây xanh Hà Nội.', occurredAt: '2026-08-13T10:15:00.000Z', actorRole: 'ADMIN' },
    ],
    messages: [
      { id: 'm102-1', author: 'Phạm Minh Đức (Tài xế Grab)', authorRole: 'CITIZEN', content: 'Vòng xuyến này xe cộ đi lại rất đông, cỏ mọc cao quá đầu người làm rẽ cua rất nguy hiểm, suýt chút nữa tôi tông vào xe máy khác.', createdAt: '2026-08-13T10:05:00.000Z', visibility: 'public' },
      { id: 'm102-2', author: 'Ban Quản lý Cây xanh', authorRole: 'ADMIN', content: 'Đã lên lịch cắt tỉa phát quang bụi cỏ dại dải phân cách trong ngày 15/08.', createdAt: '2026-08-13T10:20:00.000Z', visibility: 'public' },
    ],
  },

  // 3. Ổ gà lớn mặt đường nhựa (oga)
  {
    id: 'report-oga',
    code: 'HN-2026-00103',
    title: 'Ổ gà lớn lởm chởm đá sỏi trên mặt đường nhựa',
    summary: 'Ổ gà sâu lộ toàn bộ lớp đá dăm gồ ghề giữa làn đường ô tô xe máy, xe đi qua bị dằn xóc mạnh, nguy cơ trượt ngã rất cao.',
    address: 'Đường Hoàng Quốc Việt, Cầu Giấy, Hà Nội',
    ward: 'Cầu Giấy',
    category: mapCategories[0], // Đường, vỉa hè
    interestCount: 62,
    isInterested: true,
    priority: 'urgent',
    status: 'in_progress',
    isVerified: true,
    publicLocation: { lat: 21.0455, lng: 105.7960 },
    coverImage: { url: SAMPLE_PROBLEM_IMAGES.oga, alt: 'Ổ gà lớn sạt vỡ lớp bê tông nhựa trên đường' },
    updatedAt: '2026-08-14T06:30:00.000Z',
    version: 4,
    allowedActions: ['toggle_interest', 'send_message'],
    images: [
      image('before', SAMPLE_PROBLEM_IMAGES.oga, 'Mặt đường nứt toác tạo hố sâu lộ đá dăm sắc nhọn', 13),
    ],
    events: [
      { id: 'e103-1', label: 'Đã tiếp nhận', detail: 'Chuyển Đội Quản lý Duy tu Giao thông số 2.', occurredAt: '2026-08-13T08:00:00.000Z', actorRole: 'ADMIN' },
      { id: 'e103-2', label: 'Đang xử lý', detail: 'Đơn vị thi công đã chở nhựa đường nguội và máy đầm đến hiện trường.', occurredAt: '2026-08-14T06:30:00.000Z', actorRole: 'STAFF' },
    ],
    messages: [
      { id: 'm103-1', author: 'Trần Đình Trọng (Sinh viên)', authorRole: 'CITIZEN', content: 'Tối qua có chị đi xe máy sập ổ gà này ngã xước hết tay chân. Đề nghị các bác quản lý cầu đường vá lại gấp!', createdAt: '2026-08-13T08:10:00.000Z', visibility: 'public' },
      { id: 'm103-2', author: 'Kỹ sư Đào Văn Quyết', authorRole: 'STAFF', content: 'Đội duy tu đang tiến hành cào bóc lớp nhựa hư hại và rải thảm bê tông nhựa nóng bù phụ mặt đường ngay trong sáng nay.', createdAt: '2026-08-14T06:35:00.000Z', visibility: 'public' },
    ],
  },

  // 4. Lấn chiếm vỉa hè sửa xe & dựng dù (lanchiem)
  {
    id: 'report-lanchiem',
    code: 'HN-2026-00104',
    title: 'Lấn chiếm toàn bộ vỉa hè sửa xe & dựng ô dù trước cổng viện',
    summary: 'Hàng chục xe đạp điện, đồ nghề sửa chữa, ô dù che kín toàn bộ vỉa hè người đi bộ trước cổng bệnh viện, người nhà bệnh nhân phải đi bộ dưới lòng đường.',
    address: 'Trước Bệnh viện Đa khoa Hà Đông, Quang Trung, Hà Đông, Hà Nội',
    ward: 'Hà Đông',
    category: mapCategories[5], // Trật tự đô thị
    interestCount: 47,
    isInterested: false,
    priority: 'urgent',
    status: 'rework',
    isVerified: true,
    publicLocation: { lat: 20.9698, lng: 105.7765 },
    coverImage: { url: SAMPLE_PROBLEM_IMAGES.lanchiem, alt: 'Vỉa hè trước Bệnh viện Hà Đông bị lấn chiếm làm bãi sửa xe' },
    updatedAt: '2026-08-13T14:20:00.000Z',
    version: 5,
    allowedActions: ['toggle_interest', 'send_message'],
    images: [
      image('before', SAMPLE_PROBLEM_IMAGES.lanchiem, 'Ô dù cỡ lớn, xe điện và đồ nghề sửa chữa chiếm kín vỉa hè', 12),
    ],
    events: [
      { id: 'e104-1', label: 'Yêu cầu xử lý lại', detail: 'Tình trạng tái lấn chiếm sau khi lực lượng chức năng rút quân.', occurredAt: '2026-08-13T14:20:00.000Z', actorRole: 'CITIZEN' },
    ],
    messages: [
      { id: 'm104-1', author: 'Vũ Thị Thanh Hà', authorRole: 'CITIZEN', content: 'Khu vực cổng viện có nhiều bệnh nhân già yếu và xe lăn nhưng vỉa hè bị biến thành xưởng sửa xe máy, rác nilon và dầu mỡ vương vãi rất nhếch nhác.', createdAt: '2026-08-13T14:25:00.000Z', visibility: 'public' },
      { id: 'm104-2', author: 'Quản trị viên Hà Đông', authorRole: 'ADMIN', content: 'UBND Phường Quang Trung đã chỉ đạo Đội Trật tự Đô thị kiểm tra, thu giữ tang vật vi phạm và cắm biển cấm tụ tập kinh doanh tại khu vực này.', createdAt: '2026-08-13T15:00:00.000Z', visibility: 'public' },
    ],
  },

  // 5. Đèn đường mất điện tối om (denduonghong)
  {
    id: 'report-denduonghong',
    code: 'HN-2026-00105',
    title: 'Đèn chiếu sáng tắt tối om đoạn đường sắt trên cao ban đêm',
    summary: 'Hàng loạt cột đèn cao áp bị mất điện chiếu sáng vào ban đêm, phương tiện xe máy và xe đạp lưu thông trong bóng tối tiềm ẩn nguy hiểm.',
    address: 'Đoạn đường sắt trên cao Nguyễn Trãi, Thanh Xuân, Hà Nội',
    ward: 'Thanh Xuân',
    category: mapCategories[1], // Chiếu sáng
    interestCount: 51,
    isInterested: false,
    priority: 'high',
    status: 'in_progress',
    isVerified: true,
    publicLocation: { lat: 20.9985, lng: 105.8155 },
    coverImage: { url: SAMPLE_PROBLEM_IMAGES.denduonghong, alt: 'Người dân đi xe đạp trong bóng tối dưới chân cầu đường sắt' },
    updatedAt: '2026-08-14T02:00:00.000Z',
    version: 3,
    allowedActions: ['toggle_interest', 'send_message'],
    images: [
      image('before', SAMPLE_PROBLEM_IMAGES.denduonghong, 'Toàn bộ dãy đèn cao áp bị tắt tối om vào ban đêm', 13),
    ],
    events: [
      { id: 'e105-1', label: 'Đang xử lý', detail: 'Đơn vị Chiếu sáng Đô thị kiểm tra trạm biến áp và đường cáp ngầm.', occurredAt: '2026-08-14T02:00:00.000Z', actorRole: 'STAFF' },
    ],
    messages: [
      { id: 'm105-1', author: 'Hoàng Văn Thao (Cư dân Thanh Xuân)', authorRole: 'CITIZEN', content: 'Đoạn này đã 3 đêm liền không có đèn đường, bóng tối đen kịt chỉ có đèn pha xe máy, rất dễ đâm vào dải phân cách.', createdAt: '2026-08-14T02:05:00.000Z', visibility: 'public' },
      { id: 'm105-2', author: 'Cán bộ Đội Chiếu Sáng', authorRole: 'STAFF', content: 'Phát hiện sự cố đứt cáp ngầm do thi công cáp viễn thông gần đó. Kỹ thuật viên đang đấu nối lại hộp phân phối để cấp điện trước 18h tối nay.', createdAt: '2026-08-14T03:30:00.000Z', visibility: 'public' },
    ],
  },

  // 6. Đèn tín hiệu hỏng số đếm 88 (denbihong)
  {
    id: 'report-denbihong',
    code: 'HN-2026-00106',
    title: 'Cột đèn tín hiệu giao thông hỏng đồng hồ đếm số',
    summary: 'Đèn tín hiệu giao thông bị treo số 88, các mắt đèn xanh đỏ bị mất tín hiệu khiến người tham gia giao thông không biết thời điểm được đi hay dừng.',
    address: 'Nút giao Đại Cổ Việt - Giải Phóng, Hai Bà Trưng, Hà Nội',
    ward: 'Hai Bà Trưng',
    category: mapCategories[1], // Chiếu sáng / Tín hiệu
    interestCount: 42,
    isInterested: false,
    priority: 'urgent',
    status: 'in_progress',
    isVerified: true,
    publicLocation: { lat: 21.0082, lng: 105.8458 },
    coverImage: { url: SAMPLE_PROBLEM_IMAGES.denbihong, alt: 'Đèn giao thông bị treo số 88 và tắt toàn bộ đèn tín hiệu' },
    updatedAt: '2026-08-14T04:30:00.000Z',
    version: 3,
    allowedActions: ['toggle_interest', 'send_message'],
    images: [
      image('before', SAMPLE_PROBLEM_IMAGES.denbihong, 'Màn hình đếm giây hiển thị lỗi 88, cụm đèn chính không phát sáng', 14),
    ],
    events: [
      { id: 'e106-1', label: 'Đã tiếp nhận', detail: 'Chuyển Đội Đèn Tín hiệu Giao thông - Công an TP Hà Nội.', occurredAt: '2026-08-14T04:40:00.000Z', actorRole: 'ADMIN' },
      { id: 'e106-2', label: 'Đang xử lý', detail: 'Xe thang chuyên dụng và kỹ thuật viên đã tiếp cận tủ điều khiển.', occurredAt: '2026-08-14T05:15:00.000Z', actorRole: 'STAFF' },
    ],
    messages: [
      { id: 'm106-1', author: 'Dương Tuấn Kiệt (Tài xế Taxi)', authorRole: 'CITIZEN', content: 'Ngã tư xe cộ xung đột liên tục vì không ai biết đèn xanh hay đỏ. Cần xử lý khẩn!', createdAt: '2026-08-14T04:35:00.000Z', visibility: 'public' },
      { id: 'm106-2', author: 'Cán bộ Kỹ thuật Đèn Giao thông', authorRole: 'STAFF', content: 'Đang thay thế bo mạch trung tâm và cảm biến đếm thời gian. Dự kiến hoàn tất và vận hành lại lúc 10h30.', createdAt: '2026-08-14T05:20:00.000Z', visibility: 'public' },
    ],
  },

  // 7. Bãi rác tự phát dưới biển cấm đổ rác (bairac)
  {
    id: 'report-bairac',
    code: 'HN-2026-00107',
    title: 'Bãi rác tự phát tràn ngập vỉa hè dưới biển cấm đổ rác',
    summary: 'Rác thải sinh hoạt chất đống tràn lan quanh thùng rác 700L ngay trước biển phạt 500k-1 triệu đồng, bốc mùi hôi thối nồng nặc trên phố trung tâm.',
    address: 'Phố Hàng Bài - Hai Bà Trưng, Hoàn Kiếm, Hà Nội',
    ward: 'Hoàn Kiếm',
    category: mapCategories[4], // Vệ sinh
    interestCount: 39,
    isInterested: false,
    priority: 'high',
    status: 'accepted',
    isVerified: true,
    publicLocation: { lat: 21.0225, lng: 105.8530 },
    coverImage: { url: SAMPLE_PROBLEM_IMAGES.bairac, alt: 'Bãi rác tràn lan dưới biển phạt tiền cấm đổ rác' },
    updatedAt: '2026-08-13T20:45:00.000Z',
    version: 2,
    allowedActions: ['toggle_interest', 'send_message'],
    images: [
      image('before', SAMPLE_PROBLEM_IMAGES.bairac, 'Túi rác nilon và thức ăn thừa vứt bừa bãi ra lòng đường', 13),
    ],
    events: [
      { id: 'e107-1', label: 'Đã tiếp nhận', detail: 'Giao Công ty Môi trường Đô thị URENCO Hoàn Kiếm tăng cường xe ép rác.', occurredAt: '2026-08-13T21:00:00.000Z', actorRole: 'ADMIN' },
    ],
    messages: [
      { id: 'm107-1', author: 'Nguyễn Bích Ngọc (Kinh doanh)', authorRole: 'CITIZEN', content: 'Biển phạt treo to tướng mà hàng quán cứ vứt rác tràn ra cả vỉa hè và lòng đường, nước rác chảy đen ngòm.', createdAt: '2026-08-13T20:50:00.000Z', visibility: 'public' },
      { id: 'm107-2', author: 'Quản trị viên URENCO Hoàn Kiếm', authorRole: 'ADMIN', content: 'Đã cử đội thu gom cơ động dọn sạch trong đêm và phối hợp công an phường trích xuất camera phạt nguội các trường hợp xả rác bừa bãi.', createdAt: '2026-08-13T21:30:00.000Z', visibility: 'public' },
    ],
  },

  // 8. Hố ga vỉa hè mất nắp cắm cọc tiêu tạm (napho)
  {
    id: 'report-napho',
    code: 'HN-2026-00108',
    title: 'Hố ga vỉa hè mất nắp cắm cọc tiêu túi rác tạm bợ',
    summary: 'Hố thu nước trên vỉa hè bị vỡ mất nắp đậy tạo thành cái bẫy nguy hiểm, người dân phải cắm cọc tiêu nhựa và túi rác tạm để cảnh báo người đi bộ.',
    address: 'Phố Đội Cấn, Ba Đình, Hà Nội',
    ward: 'Ba Đình',
    category: mapCategories[3], // Thoát nước
    interestCount: 58,
    isInterested: false,
    priority: 'urgent',
    status: 'in_progress',
    isVerified: true,
    publicLocation: { lat: 21.0345, lng: 105.8190 },
    coverImage: { url: SAMPLE_PROBLEM_IMAGES.napho, alt: 'Hố ga mất nắp cắm cọc tiêu hình nón cảnh báo' },
    updatedAt: '2026-08-14T05:00:00.000Z',
    version: 3,
    allowedActions: ['toggle_interest', 'send_message'],
    images: [
      image('before', SAMPLE_PROBLEM_IMAGES.napho, 'Miệng hố ga hở toác với cọc tiêu chèn rác cảnh báo', 14),
    ],
    events: [
      { id: 'e108-1', label: 'Đang xử lý', detail: 'Công ty Thoát nước Hà Nội đã vận chuyển nắp đan gang chịu lực mới đến thay thế.', occurredAt: '2026-08-14T05:00:00.000Z', actorRole: 'STAFF' },
    ],
    messages: [
      { id: 'm108-1', author: 'Nguyễn Văn Toàn', authorRole: 'CITIZEN', content: 'Miệng hố sâu gần 1m nằm sát mép đường xe chạy, cọc tiêu này ban đêm rất khó nhìn, lỡ ai thụt chân xuống thì vô cùng nguy hiểm!', createdAt: '2026-08-14T05:10:00.000Z', visibility: 'public' },
      { id: 'm108-2', author: 'Cán bộ Nguyễn Văn Bình', authorRole: 'STAFF', content: 'Đội thi công đang đúc lại gờ bê tông xung quanh và lắp nắp gang composite chống trộm mới ngay trong sáng nay.', createdAt: '2026-08-14T05:40:00.000Z', visibility: 'public' },
    ],
  },

  // 9. Cây xanh che khuất đèn tín hiệu giao thông (chebienbao)
  {
    id: 'report-chebienbao',
    code: 'HN-2026-00109',
    title: 'Thân cây & cành lá mọc che khuất đèn tín hiệu giao thông',
    summary: 'Thân cây xà cừ và cành lá rậm rạp mọc ôm sát cột đèn tín hiệu, che khuất tầm nhìn đèn đỏ khiến người đi đường rất dễ vi phạm hoặc phanh gấp.',
    address: 'Phố Phan Đình Phùng, Ba Đình, Hà Nội',
    ward: 'Ba Đình',
    category: mapCategories[2], // Cây xanh
    interestCount: 31,
    isInterested: false,
    priority: 'medium',
    status: 'new',
    isVerified: false,
    publicLocation: { lat: 21.0395, lng: 105.8410 },
    coverImage: { url: SAMPLE_PROBLEM_IMAGES.chebienbao, alt: 'Cành cây ôm sát che khuất hộp đèn tín hiệu giao thông' },
    updatedAt: '2026-08-14T06:00:00.000Z',
    version: 1,
    allowedActions: ['toggle_interest', 'send_message'],
    images: [
      image('before', SAMPLE_PROBLEM_IMAGES.chebienbao, 'Tán lá rậm rạp che kín mắt đèn đỏ và đồng hồ đếm giây', 14),
    ],
    events: [
      { id: 'e109-1', label: 'Mới gửi', detail: 'Hệ thống đã tiếp nhận phản ánh, đang phân luồng cho Xí nghiệp Quản lý Cây xanh.', occurredAt: '2026-08-14T06:00:00.000Z', actorRole: 'CITIZEN' },
    ],
    messages: [
      { id: 'm109-1', author: 'Đặng Tuấn Nghĩa (Tài xế ô tô)', authorRole: 'CITIZEN', content: 'Đi từ hướng Hoàng Diệu rẽ sang không thể nhìn thấy đèn đỏ vì thân cây chắn ngang, đến sát nút giao mới giật mình phanh gấp.', createdAt: '2026-08-14T06:05:00.000Z', visibility: 'public' },
    ],
  },

  // 10. Gạch vỉa hè bong tróc vỡ nát (gachviahe)
  {
    id: 'report-gachviahe',
    code: 'HN-2026-00110',
    title: 'Gạch lát vỉa hè bong tróc, vỡ nát lồi lõm',
    summary: 'Gạch block lát vỉa hè bị nứt vỡ nhiều mảng lớn, bề mặt lồi lõm sụt lún nguy cơ trượt ngã cho người già và học sinh đi bộ.',
    address: 'Phố Giảng Võ, Ba Đình, Hà Nội',
    ward: 'Ba Đình',
    category: mapCategories[0], // Đường, vỉa hè
    interestCount: 35,
    isInterested: false,
    priority: 'high',
    status: 'accepted',
    isVerified: true,
    publicLocation: { lat: 21.0278, lng: 105.8174 },
    coverImage: { url: SAMPLE_PROBLEM_IMAGES.gachviahe, alt: 'Các viên gạch vỉa hè hình cánh quạt bị vỡ nát sụt lún' },
    updatedAt: '2026-08-13T16:00:00.000Z',
    version: 2,
    allowedActions: ['toggle_interest', 'send_message'],
    images: [
      image('before', SAMPLE_PROBLEM_IMAGES.gachviahe, 'Mảng vỉa hè bị bong gạch, lồi lõm rãnh sâu với lá cây rụng', 13),
    ],
    events: [
      { id: 'e110-1', label: 'Đã tiếp nhận', detail: 'Phòng Quản lý Đô thị Ba Đình đã khảo sát và duyệt kế hoạch sửa chữa.', occurredAt: '2026-08-13T16:15:00.000Z', actorRole: 'ADMIN' },
    ],
    messages: [
      { id: 'm110-1', author: 'Lê Thu Phương (Cư dân Giảng Võ)', authorRole: 'CITIZEN', content: 'Khu vực này gần trường mầm non và THCS, các cháu chạy chơi vấp ngã liên tục. Mong sớm được lát lại bằng phẳng.', createdAt: '2026-08-13T16:05:00.000Z', visibility: 'public' },
      { id: 'm110-2', author: 'Quản trị viên Ba Đình', authorRole: 'ADMIN', content: 'Đơn vị bảo trì hạ tầng sẽ tiến hành lát lại toàn bộ đoạn gạch hỏng từ ngày 15/08.', createdAt: '2026-08-13T16:30:00.000Z', visibility: 'public' },
    ],
  },

  // 11. Ngập úng sâu sau mưa đường Nguyễn Trãi (nguyentrairain)
  {
    id: 'report-nguyentrairain',
    code: 'HN-2026-00111',
    title: 'Ngập úng sâu trên đường Nguyễn Trãi sau cơn mưa lớn',
    summary: 'Nước ngập sâu từ 40-60cm trên làn đường xe buýt và xe máy, Xí nghiệp thoát nước phải đặt biển cảnh báo và điều động công nhân trực phân luồng.',
    address: 'Đoạn Ga Thượng Đình, Đường Nguyễn Trãi, Thanh Xuân, Hà Nội',
    ward: 'Thanh Xuân',
    category: mapCategories[3], // Thoát nước
    interestCount: 88,
    isInterested: false,
    priority: 'urgent',
    status: 'in_progress',
    isVerified: true,
    publicLocation: { lat: 20.9930, lng: 105.8125 },
    coverImage: { url: SAMPLE_PROBLEM_IMAGES.nguyentrairain, alt: 'Đường Nguyễn Trãi ngập sâu, xe buýt lội nước cạnh biển cảnh báo XN Thoát nước' },
    updatedAt: '2026-08-14T07:00:00.000Z',
    version: 5,
    allowedActions: ['toggle_interest', 'send_message'],
    images: [
      image('before', SAMPLE_PROBLEM_IMAGES.nguyentrairain, 'Đường Nguyễn Trãi ngập mênh mông, công nhân thoát nước mặc áo mưa vàng ứng trực', 14),
    ],
    events: [
      { id: 'e111-1', label: 'Đang xử lý', detail: 'Xí nghiệp Thoát nước số 1 kích hoạt 3 trạm bơm di động và hạ cửa xả sông Tô Lịch.', occurredAt: '2026-08-14T07:00:00.000Z', actorRole: 'STAFF' },
    ],
    messages: [
      { id: 'm111-1', author: 'Phan Văn Hậu (Hành khách xe buýt)', authorRole: 'CITIZEN', content: 'Mưa lớn 45 phút mà đường ngập như sông, xe máy chết máy la liệt dắt bộ trên vỉa hè.', createdAt: '2026-08-14T07:05:00.000Z', visibility: 'public' },
      { id: 'm111-2', author: 'Cán bộ Thoát Nước Hà Nội', authorRole: 'STAFF', content: 'Tổ cơ động XN Thoát nước số 1 đang túc trực mở toàn bộ miệng hố ga thu nước và vận hành máy bơm công suất lớn. Nước đang rút dần.', createdAt: '2026-08-14T07:30:00.000Z', visibility: 'public' },
      { id: 'm111-3', author: 'Trần Lan Anh (Người đi đường)', authorRole: 'CITIZEN', content: 'Thấy các chú công nhân dầm mưa phân luồng rất vất vả, cảm ơn các lực lượng ứng trực khẩn cấp!', createdAt: '2026-08-14T07:45:00.000Z', visibility: 'public' },
    ],
  },
];

export function getSynchronizedAdminReports() {
  return initialMapReports.map((report) => ({
    id: `admin-${report.id}`,
    code: report.code,
    title: report.title,
    address: report.address,
    district: report.address.split(',')[1]?.trim() || report.ward,
    ward: report.ward,
    category: report.category.name,
    status: report.status,
    priority: report.priority,
    interestCount: report.interestCount,
    version: report.version,
    image: getReportImage(report.code),
    submittedAt: report.updatedAt,
    citizenName: report.messages.find(m => m.authorRole === 'CITIZEN')?.author || 'Người dân Hà Nội',
    citizenPhone: `09${Math.floor(10000000 + Math.random() * 90000000)}`,
    description: report.summary,
    assignedStaff: report.status === 'in_progress' ? 'Cán bộ Nguyễn Văn Bình' : undefined,
    assignedDept: report.status === 'in_progress' ? 'Đơn vị Thoát nước / Hạ tầng Hà Nội' : undefined,
    dueDate: report.status === 'in_progress' ? '2026-08-15T18:00:00+07:00' : undefined,
    progress: report.status === 'in_progress' ? 60 : report.status === 'completed' ? 100 : 15,
  }));
}

export function getSynchronizedUserReports() {
  return initialMapReports.map((report, idx) => ({
    id: report.id,
    code: report.code,
    title: report.title,
    category: report.category.name,
    categoryColor: report.category.color,
    ward: report.ward,
    status: report.status,
    updatedAt: report.updatedAt,
    interestCount: report.interestCount,
    tab: idx % 2 === 0 ? 'created' : 'following',
    image: getReportImage(report.code),
  }));
}
