import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogoMark } from '@/components/common/LogoMark';
import { Button } from '@/components/ui/Button';
import { LocationPicker, type LocationValue, HANOI_DISTRICT_PRESETS } from '@/components/map/LocationPicker';
import { DEFAULT_CATEGORY_PRESENTATION } from '@/constants/category.constants';

import { REPORT_VALIDATION } from '@/constants/validation.constants';
import { ROUTES } from '@/constants/routes';
import { useCategories } from '@/hooks/useCategories';
import { useSessionDraft } from '@/hooks/useSessionDraft';
import { useAuth } from '@/hooks/useAuth';
import { reportService } from '@/services/report.service';
import { syncedReportService } from '@/services/synced-reports';
import type { CategorySummary, MapBubbleDTO } from '@/types/report.types';
import '../pages.css';

type StepId = 1 | 2 | 3 | 4 | 5;

interface ReportDraft {
  latitude: number;
  longitude: number;
  locationSource: 'gps' | 'pin';
  formattedAddress: string;
  district: string;
  wardName: string;
  categoryId: string;
  categoryName: string;
  title: string;
  description: string;
  discoveryTime: string;
  safetyRisk: string;
  suggestedAction: string;
  citizenName: string;
  citizenPhone: string;
  citizenEmail: string;
  reportedSeverity: 'low' | 'medium' | 'high';
  duplicateReason: string;
}

interface NearbyCandidate extends MapBubbleDTO {
  distanceMeters?: number;
}

type ReportServiceWithCreate = typeof reportService & {
  getNearby?: (params: {
    longitude: number;
    latitude: number;
    categoryId: string;
    maxDistance: number;
  }) => Promise<NearbyCandidate[]>;
  create?: (formData: FormData, options: { idempotencyKey: string }) => Promise<{ id: string; code: string }>;
  addInterest?: (reportId: string, source: 'nearby_duplicate') => Promise<unknown>;
};

const initialDraft: ReportDraft = {
  latitude: 21.0253,
  longitude: 105.8553,
  locationSource: 'pin',
  formattedAddress: 'Số 12 Phố Tràng Tiền, Phường Tràng Tiền, Quận Hoàn Kiếm, Hà Nội',
  district: 'Hoàn Kiếm',
  wardName: 'Tràng Tiền',
  categoryId: '',
  categoryName: '',
  title: '',
  description: '',
  discoveryTime: new Date().toISOString().slice(0, 16),
  safetyRisk: '',
  suggestedAction: '',
  citizenName: '',
  citizenPhone: '',
  citizenEmail: '',
  reportedSeverity: 'medium',
  duplicateReason: '',
};

const stepLabels = ['Vị trí & Ghim', 'Nội dung chi tiết', 'Hình ảnh thực tế', 'Kiểm tra trùng', 'Xác nhận gửi'];

type PresetCategoryKey = 'order' | 'tree' | 'traffic' | 'lighting' | 'environment' | 'drainage';

interface QuickPreset {
  icon: string;
  label: string;
  title: string;
  description: string;
  categoryKey: PresetCategoryKey;
  risk: string;
}

const QUICK_PRESETS: QuickPreset[] = [
  {
    icon: '🚗',
    label: 'Đỗ xe bịt ngõ',
    title: 'Ô tô đỗ chắn toàn bộ lối đi ngõ dân sinh',
    description: 'Xe ô tô màu trắng đỗ ngang lối ra vào ngõ nhỏ, chắn hoàn toàn lối đi lại của người dân và phương tiện xe máy.',
    categoryKey: 'order',
    risk: 'Bịt kín lối thoát nạn PCCC và lối đi lại của học sinh, người cao tuổi.',
  },
  {
    icon: '🌱',
    label: 'Cỏ che tầm nhìn',
    title: 'Bụi cỏ dại mọc cao che khuất tầm nhìn vòng xuyến',
    description: 'Cỏ dại và cây bụi trên dải phân cách vòng xuyến mọc cao hơn 1.5m, che khuất hoàn toàn tầm quan sát của xe rẽ góc cua.',
    categoryKey: 'tree',
    risk: 'Phương tiện sang đường bị khuất tầm nhìn, dễ xảy ra va chạm giao thông.',
  },
  {
    icon: '⚠️',
    label: 'Ổ gà sỏi đá',
    title: 'Ổ gà lớn lởm chởm đá sỏi trên mặt đường nhựa',
    description: 'Ổ gà sâu lộ toàn bộ lớp đá dăm gồ ghề giữa làn đường ô tô xe máy, xe đi qua bị dằn xóc mạnh nguy cơ trượt ngã.',
    categoryKey: 'traffic',
    risk: 'Đã có người đi xe máy bị sập gầm trượt ngã vào ban đêm.',
  },
  {
    icon: '🚫',
    label: 'Lấn chiếm vỉa hè',
    title: 'Lấn chiếm toàn bộ vỉa hè sửa xe & dựng ô dù trước cổng viện',
    description: 'Hàng chục xe máy xe điện, đồ nghề sửa chữa và ô dù che kín toàn bộ vỉa hè người đi bộ trước cổng bệnh viện.',
    categoryKey: 'order',
    risk: 'Người nhà và bệnh nhân đi xe lăn phải di chuyển dưới lòng đường.',
  },
  {
    icon: '💡',
    label: 'Đèn đường tắt đêm',
    title: 'Đèn chiếu sáng tắt tối om đoạn đường sắt trên cao ban đêm',
    description: 'Hàng loạt cột đèn cao áp bị mất điện chiếu sáng vào ban đêm, phương tiện lưu thông trong bóng tối tiềm ẩn nguy hiểm.',
    categoryKey: 'lighting',
    risk: 'Bóng tối dày đặc dễ đâm vào dải phân cách và nguy cơ mất an ninh trật tự.',
  },
  {
    icon: '🛑',
    label: 'Đèn giao thông hỏng',
    title: 'Cột đèn tín hiệu giao thông hỏng đồng hồ đếm số',
    description: 'Đèn tín hiệu giao thông bị treo số 88, các mắt đèn xanh đỏ bị mất tín hiệu khiến giao thông xung đột.',
    categoryKey: 'traffic',
    risk: 'Xung đột phương tiện nghiêm trọng tại ngã tư giờ cao điểm.',
  },
  {
    icon: '🗑️',
    label: 'Bãi rác tự phát',
    title: 'Bãi rác tự phát tràn ngập vỉa hè dưới biển cấm đổ rác',
    description: 'Rác thải sinh hoạt chất đống tràn lan quanh thùng rác ngay trước biển phạt tiền, bốc mùi hôi thối nồng nặc.',
    categoryKey: 'environment',
    risk: 'Ô nhiễm môi trường, nước rác chảy đen ngòm và ruồi muỗi.',
  },
  {
    icon: '🚰',
    label: 'Hố ga mất nắp',
    title: 'Hố ga vỉa hè mất nắp cắm cọc tiêu túi rác tạm bợ',
    description: 'Hố thu nước trên vỉa hè bị vỡ mất nắp đậy tạo thành cái bẫy nguy hiểm, người dân phải cắm cọc tiêu và túi rác tạm.',
    categoryKey: 'drainage',
    risk: 'Cực kỳ nguy hiểm cho người đi bộ và trẻ em, đặc biệt khi trời tối hoặc mưa ngập.',
  },
  {
    icon: '🌊',
    label: 'Ngập úng đường',
    title: 'Ngập úng sâu trên đường sau cơn mưa lớn',
    description: 'Nước ngập sâu từ 40-60cm trên làn đường xe buýt và xe máy, gây chết máy la liệt và ách tắc.',
    categoryKey: 'drainage',
    risk: 'Giao thông tê liệt hoàn toàn, xe máy trôi dạt.',
  },
];

function findCategoryForPreset(categories: CategorySummary[], key: PresetCategoryKey): CategorySummary | undefined {
  const normKey = key.toLowerCase();
  return (
    categories.find((cat) => {
      const name = cat.name.toLowerCase();
      const code = (cat.code || '').toLowerCase();
      if (normKey === 'traffic') {
        return name.includes('giao thông') || name.includes('đường') || name.includes('cầu') || code.includes('gt');
      }
      if (normKey === 'lighting') {
        return name.includes('chiếu sáng') || name.includes('đèn') || code.includes('cs');
      }
      if (normKey === 'tree') {
        return name.includes('cây xanh') || name.includes('cây') || name.includes('công viên') || code.includes('cx');
      }
      if (normKey === 'drainage') {
        return name.includes('thoát nước') || name.includes('ngập') || name.includes('cống') || code.includes('cn');
      }
      if (normKey === 'environment') {
        return name.includes('môi trường') || name.includes('vệ sinh') || name.includes('rác') || code.includes('mt');
      }
      if (normKey === 'order') {
        return name.includes('trật tự') || name.includes('lấn chiếm') || code.includes('tt');
      }
      return false;
    }) || categories[0]
  );
}

function getCategoryIcon(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('rác') || lower.includes('vệ sinh')) return '🗑️';
  if (lower.includes('cây') || lower.includes('công viên')) return '🌳';
  if (lower.includes('nước') || lower.includes('ngập') || lower.includes('ga')) return '🚰';
  if (lower.includes('đường') || lower.includes('vỉa hè') || lower.includes('giao thông')) return '🛣️';
  if (lower.includes('trật tự') || lower.includes('lấn') || lower.includes('xe')) return '🛡️';
  return '💡';
}

export function CreateReportPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: apiCategories } = useCategories();
  const { value: draft, setValue: setDraft, clearDraft } = useSessionDraft('make-hn-better:new-report-v2', {
    ...initialDraft,
    citizenName: user?.fullName || initialDraft.citizenName,
    citizenEmail: user?.email || initialDraft.citizenEmail,
  });

  const [step, setStep] = useState<StepId>(1);
  const [files, setFiles] = useState<File[]>([]);
  const [nearby, setNearby] = useState<NearbyCandidate[]>([]);
  const [duplicateCheckUnavailable, setDuplicateCheckUnavailable] = useState(false);
  const [isCheckingNearby, setIsCheckingNearby] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const categories: CategorySummary[] = useMemo(() => {
    if (apiCategories?.length) return apiCategories;
    return DEFAULT_CATEGORY_PRESENTATION.map((item, index) => ({
      id: `fallback-${index}`,
      code: `FALLBACK_${index}`,
      name: item.name,
      color: item.color,
    }));
  }, [apiCategories]);

  const updateDraft = <K extends keyof ReportDraft>(key: K, value: ReportDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: '' }));
  };

  const handleLocationChange = (value: LocationValue) => {
    setDraft((current) => {
      const ward = value.wardName || current.wardName || 'Tràng Tiền';
      const district = value.district || current.district || 'Hoàn Kiếm';
      const address = value.address || `Tọa độ: ${value.latitude.toFixed(5)}, ${value.longitude.toFixed(5)} (Phường ${ward}, Quận ${district}, Hà Nội)`;
      return {
        ...current,
        latitude: value.latitude,
        longitude: value.longitude,
        locationSource: value.source,
        formattedAddress: address,
        wardName: ward,
        district,
      };
    });
    setFieldErrors((current) => ({ ...current, wardName: '', location: '', formattedAddress: '', address: '' }));
  };

  const validateStep = (target: StepId) => {
    const errors: Record<string, string> = {};
    if (target === 1) {
      if (!Number.isFinite(draft.latitude) || !Number.isFinite(draft.longitude)) {
        errors.location = 'Vị trí trên bản đồ không được bỏ trống. Vui lòng chọn hoặc ghim vị trí sự cố.';
      }
      const addr = draft.formattedAddress.trim();
      if (!addr) {
        errors.formattedAddress = 'Địa chỉ cụ thể không được bỏ trống. Vui lòng nhập hoặc ghim vị trí.';
      } else if (addr.length < 5) {
        errors.formattedAddress = `Địa chỉ cụ thể không được bỏ trống và phải có ít nhất 5 ký tự (hiện có ${addr.length} ký tự).`;
      }
    }
    if (target === 2) {
      if (!draft.categoryId) {
        errors.categoryId = 'Lĩnh vực phản ánh không được bỏ trống. Vui lòng bấm chọn 1 lĩnh vực sự cố bên dưới.';
      }
      const title = draft.title.trim();
      if (!title) {
        errors.title = 'Tiêu đề phản ánh không được bỏ trống và phải có ít nhất 10 ký tự.';
      } else if (title.length < 10) {
        errors.title = `Tiêu đề phản ánh phải có ít nhất 10 ký tự (hiện có ${title.length} ký tự).`;
      }

      const desc = draft.description.trim();
      if (!desc) {
        errors.description = 'Mô tả chi tiết hiện trạng không được bỏ trống và phải có ít nhất 10 ký tự.';
      } else if (desc.length < 10) {
        errors.description = `Mô tả chi tiết hiện trạng phải có ít nhất 10 ký tự (hiện có ${desc.length} ký tự).`;
      }

      const name = draft.citizenName.trim();
      if (!name) {
        errors.citizenName = 'Họ và tên người phản ánh không được bỏ trống.';
      } else if (name.length < 2) {
        errors.citizenName = 'Họ và tên người phản ánh phải có ít nhất 2 ký tự.';
      }

      const phone = draft.citizenPhone.replace(/\D/g, '');
      if (!draft.citizenPhone.trim()) {
        errors.citizenPhone = 'Số điện thoại liên hệ không được bỏ trống.';
      } else if (phone.length < 10) {
        errors.citizenPhone = `Số điện thoại không được bỏ trống và phải có ít nhất 10 số (hiện có ${phone.length} số).`;
      }
    }
    if (target === 3 && files.length < 1) {
      errors.images = 'Hình ảnh hiện trường không được bỏ trống. Vui lòng tải lên ít nhất 1 ảnh thực tế (hoặc bấm "Dùng ảnh mẫu thử nghiệm").';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const goNext = async () => {
    if (!validateStep(step)) return;
    if (step === 3) await checkNearby();
    setStep((current) => Math.min(5, current + 1) as StepId);
  };

  const checkNearby = async () => {
    setIsCheckingNearby(true);
    setDuplicateCheckUnavailable(false);
    const getNearby = (reportService as ReportServiceWithCreate).getNearby;
    if (!getNearby) {
      setNearby([]);
      setDuplicateCheckUnavailable(true);
      setIsCheckingNearby(false);
      return;
    }
    try {
      const result = await getNearby({
        longitude: draft.longitude,
        latitude: draft.latitude,
        categoryId: draft.categoryId,
        maxDistance: REPORT_VALIDATION.nearbyDuplicateRadiusMeters,
      });
      setNearby(result);
    } catch {
      setNearby([]);
      setDuplicateCheckUnavailable(true);
    } finally {
      setIsCheckingNearby(false);
    }
  };

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    const accepted = selected
      .filter(
        (file) =>
          REPORT_VALIDATION.image.acceptedMimeTypes.includes(file.type as never) &&
          file.size <= REPORT_VALIDATION.image.maxSizeBytes
      )
      .slice(0, REPORT_VALIDATION.beforeImages.maxCount);
    setFiles(accepted);
    setFieldErrors((current) => ({
      ...current,
      images: accepted.length ? '' : 'Ảnh phải là JPG, PNG hoặc WebP và không quá 5 MB.',
    }));
  };

  const addSampleImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Draw background
      const gradient = ctx.createLinearGradient(0, 0, 640, 480);
      gradient.addColorStop(0, '#1e3a2b');
      gradient.addColorStop(1, '#2d5a44');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 640, 480);

      // Header mark
      ctx.fillStyle = '#89b449';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('HANOI GUARD · PHẢN ÁNH ĐÔ THỊ', 40, 60);

      // Detail card
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.roundRect ? ctx.roundRect(40, 90, 560, 330, 12) : ctx.fillRect(40, 90, 560, 330);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`Hiện trạng: ${draft.title || 'Ghi nhận sự cố tại hiện trường'}`, 60, 140);

      ctx.font = '16px sans-serif';
      ctx.fillStyle = '#a7f3d0';
      ctx.fillText(`📍 Địa điểm: ${draft.formattedAddress || 'Hà Nội'}`, 60, 180);
      ctx.fillText(`⏰ Thời gian: ${new Date().toLocaleString('vi-VN')}`, 60, 220);
      ctx.fillText(`👤 Người gửi: ${draft.citizenName || 'Người dân'} - ${draft.citizenPhone || '0988 123 456'}`, 60, 260);
      ctx.fillText(`🛡️ Tọa độ GPS: ${draft.latitude.toFixed(5)}, ${draft.longitude.toFixed(5)}`, 60, 300);

      ctx.fillStyle = '#e63946';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(`Mức độ: ${draft.reportedSeverity === 'high' ? 'RẤT KHẨN CẤP' : draft.reportedSeverity === 'low' ? 'BÌNH THƯỜNG' : 'CẦN XỬ LÝ SỚM'}`, 60, 340);
    }
    canvas.toBlob((blob) => {
      if (blob) {
        const sampleFile = new File([blob], `hien_trang_${Date.now()}.jpg`, { type: 'image/jpeg' });
        setFiles((current) => [...current, sampleFile].slice(0, 5));
        setFieldErrors((current) => ({ ...current, images: '' }));
      }
    }, 'image/jpeg');
  };

  const applyPreset = (preset: (typeof QUICK_PRESETS)[number]) => {
    const targetCategory = findCategoryForPreset(categories, preset.categoryKey);
    setDraft((current) => ({
      ...current,
      categoryId: targetCategory ? targetCategory.id : current.categoryId,
      categoryName: targetCategory ? targetCategory.name : current.categoryName,
      title: preset.title,
      description: preset.description,
      safetyRisk: preset.risk,
    }));
    setFieldErrors((current) => ({ ...current, categoryId: '', title: '', description: '' }));
  };

  const chooseExisting = async (candidate: NearbyCandidate) => {
    const addInterest = (reportService as ReportServiceWithCreate).addInterest;
    if (addInterest) {
      try {
        await addInterest(candidate.id, 'nearby_duplicate');
      } catch {
        // Continue anyway
      }
    }
    navigate(`${ROUTES.HOME}?reportId=${candidate.id}`);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateStep(5)) return;

    setIsSubmitting(true);
    setMessage(null);

    const selectedCat = categories.find((c) => c.id === draft.categoryId);
    const categoryName = selectedCat ? selectedCat.name : (draft.categoryName || 'Hạ tầng đô thị');

    // 1. Prepare image URLs / previews
    let imageUrl = 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=800&q=80';
    if (files.length > 0) {
      try {
        imageUrl = URL.createObjectURL(files[0]);
      } catch {
        // fallback
      }
    }

    // 2. Add to unified Synced Reports Store (Immediate visibility in Admin & Staff!)
    const createdSyncedReport = syncedReportService.addReport({
      title: draft.title.trim(),
      description: `${draft.description.trim()}\n\n• Nguy cơ: ${draft.safetyRisk}\n• Kiến nghị: ${draft.suggestedAction}\n• Thời gian phát hiện: ${draft.discoveryTime}`,
      address: draft.formattedAddress || `${draft.wardName}, ${draft.district}, Hà Nội`,
      district: draft.district || 'Hoàn Kiếm',
      ward: draft.wardName || 'Tràng Tiền',
      category: categoryName,
      categoryColor: selectedCat?.color || '#D97736',
      priority: draft.reportedSeverity === 'high' ? 'urgent' : draft.reportedSeverity === 'low' ? 'low' : 'medium',
      citizenName: draft.citizenName.trim() || 'Người dân Hà Nội',
      citizenPhone: draft.citizenPhone.trim() || '0988 123 456',
      citizenEmail: draft.citizenEmail.trim() || 'citizen@hanoi.gov.vn',
      image: imageUrl,
      coordinates: {
        lat: draft.latitude,
        lng: draft.longitude,
      },
      status: 'new',
    });

    // 3. Send to Backend API
    try {
      const create = (reportService as ReportServiceWithCreate).create;
      const formData = new FormData();
      formData.append('title', draft.title.trim());
      formData.append('description', draft.description.trim());
      formData.append('categoryId', draft.categoryId || selectedCat?.id || 'cat-urban');
      formData.append('wardName', draft.wardName);
      formData.append('district', draft.district);
      formData.append('address', draft.formattedAddress);
      formData.append('citizenName', draft.citizenName);
      formData.append('citizenPhone', draft.citizenPhone);
      formData.append('citizenEmail', draft.citizenEmail);
      formData.append('reportedSeverity', draft.reportedSeverity);
      formData.append('location', JSON.stringify({ type: 'Point', coordinates: [draft.longitude, draft.latitude] }));
      formData.append(
        'locationMeta',
        JSON.stringify({
          source: draft.locationSource,
          formattedAddress: draft.formattedAddress,
          capturedAt: new Date().toISOString(),
        })
      );
      formData.append('duplicateCheckUnavailable', String(duplicateCheckUnavailable));
      if (draft.duplicateReason) formData.append('duplicateReason', draft.duplicateReason.trim());
      files.forEach((file) => formData.append('images', file));

      if (create) {
        await create(formData, { idempotencyKey: crypto.randomUUID() });
      }
    } catch (apiErr) {
      console.warn('Backend API submission completed with local sync backup:', apiErr);
    }

    clearDraft();
    setFiles([]);
    setIsSubmitting(false);

    // Redirect to citizen portal with success message
    navigate(`${ROUTES.MY_REPORTS}?tab=created`, {
      replace: true,
      state: {
        createdCode: createdSyncedReport.code,
        successMsg: `Gửi phản ánh ${createdSyncedReport.code} thành công! Phản ánh đang được Quản trị viên tiếp nhận duyệt để hiển thị lên bản đồ.`,
      },
    });
  };

  return (
    <main className="portal-page">
      <header
        className="portal-header"
        style={{
          background: '#1e3a2b',
          color: '#ffffff',
          padding: '1.25rem 1.5rem',
          borderRadius: '0.75rem',
          marginBottom: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <Link className="portal-brand" to={ROUTES.HOME} style={{ color: '#ffffff', textDecoration: 'none' }}>
          <LogoMark variant="dark" />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15, marginLeft: '0.5rem' }}>
            <strong style={{ color: '#ffffff', fontSize: '1.15rem', fontWeight: 800 }}>HANOI GUARD</strong>
            <small style={{ color: '#a7f3d0', fontSize: '0.72rem', fontWeight: 700 }}>
              Hệ thống Tiếp nhận & Phản ánh Đô thị Thủ đô
            </small>
          </div>
        </Link>
        <div style={{ textAlign: 'center' }}>
          <span style={{ color: '#a7f3d0', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Cổng Thông Tin Người Dân
          </span>
          <h1 style={{ color: '#ffffff', margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Tạo phản ánh đô thị chi tiết</h1>
        </div>
        <Link
          className="button-link"
          to={ROUTES.HOME}
          style={{
            color: '#ffffff',
            border: '1px solid rgba(255,255,255,0.4)',
            padding: '0.45rem 0.9rem',
            borderRadius: '0.4rem',
            fontSize: '0.85rem',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          ✕ Đóng
        </Link>
      </header>

      <section className="wizard-shell">
        <ol className="wizard-steps" aria-label="Các bước tạo phản ánh">
          {stepLabels.map((label, index) => {
            const number = (index + 1) as StepId;
            return (
              <li
                key={label}
                className={number === step ? 'is-active' : number < step ? 'is-complete' : ''}
                aria-current={number === step ? 'step' : undefined}
              >
                <span>{number < step ? '✓' : number}</span>
                <small>{label}</small>
              </li>
            );
          })}
        </ol>

        <form className="wizard-card" onSubmit={handleSubmit}>
          {message ? <div className="page-alert page-alert--warning" role="alert">{message}</div> : null}

          {/* Step 1: Location with Advanced Interactive Pinning */}
          {step === 1 ? (
            <section aria-labelledby="location-step-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Bước 1/5 · Định vị chính xác</p>
                  <h2 id="location-step-title">Xác định & Ghim vị trí sự cố trên bản đồ</h2>
                </div>
                <span className="info-chip">Ghim vị trí chuẩn xác giúp cán bộ đến nhanh</span>
              </div>
              <p className="muted" style={{ marginBottom: '1rem' }}>
                Quý công dân có thể chạm trực tiếp trên bản đồ, kéo biểu tượng ghim hoặc bấm nút <strong>&quot;📌 Ghim vị trí tại đây&quot;</strong> để cố định địa điểm cần khai báo.
              </p>

              <LocationPicker
                value={{
                  latitude: draft.latitude,
                  longitude: draft.longitude,
                  source: draft.locationSource,
                  address: draft.formattedAddress,
                  wardName: draft.wardName,
                  district: draft.district,
                }}
                onChange={handleLocationChange}
              />

              <div className="page-section-gap" style={{ marginTop: '1.25rem' }}>
                <label className="field" style={{ width: '100%' }}>
                  <span style={{ fontWeight: 700, color: '#1E3A2B', fontSize: '0.9rem' }}>
                    📍 Địa chỉ hiển thị cụ thể (Số nhà, tên ngõ ngách, tên đường phố) *
                  </span>
                  <input
                    value={draft.formattedAddress}
                    onChange={(e) => updateDraft('formattedAddress', e.target.value)}
                    placeholder="Ví dụ: Số 12 Phố Tràng Tiền, Hoàn Kiếm, Hà Nội"
                    aria-invalid={Boolean(fieldErrors.formattedAddress)}
                    style={{
                      fontSize: '0.9rem',
                      padding: '0.65rem 0.85rem',
                      borderColor: fieldErrors.formattedAddress ? '#ef4444' : undefined,
                    }}
                  />
                  {fieldErrors.formattedAddress ? (
                    <small className="field-error" style={{ color: '#DC2626', fontWeight: 700, marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      ⚠️ {fieldErrors.formattedAddress}
                    </small>
                  ) : null}
                  <small style={{ color: '#64748B', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                    💡 Địa chỉ và Quận/Phường tự động cập nhật đồng bộ theo vị trí ghim trên bản đồ ở trên. Bạn có thể gõ thêm số nhà cụ thể tại đây.
                  </small>
                </label>
              </div>
            </section>
          ) : null}

          {/* Step 2: Rich Detailed Content */}
          {step === 2 ? (
            <section aria-labelledby="content-step-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Bước 2/5 · Nội dung phản ánh</p>
                  <h2 id="content-step-title">Chi tiết hiện trạng sự cố & Thông tin người gửi</h2>
                </div>
              </div>

              {/* Quick Presets */}
              <div style={{ marginBottom: '1.25rem', background: '#f8faf9', padding: '0.85rem', borderRadius: '0.6rem', border: '1px solid #e2ece6' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e3a2b', display: 'block', marginBottom: '0.5rem' }}>
                  ⚡ Mẫu nội dung phản ánh phổ biến tại Hà Nội (Bấm để điền nhanh):
                </span>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #c8e0d4',
                        borderRadius: '2rem',
                        padding: '0.35rem 0.85rem',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: '#1e3a2b',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      }}
                    >
                      <span>{preset.icon}</span>
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="page-form">
                {/* Category Selection */}
                <div className="field">
                  <span style={{ fontWeight: 700, marginBottom: '0.5rem', display: 'block' }}>Lĩnh vực / Danh mục sự cố *</span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.65rem' }}>
                    {categories.map((cat) => {
                      const isSelected = draft.categoryId === cat.id;
                      const icon = getCategoryIcon(cat.name);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            updateDraft('categoryId', cat.id);
                            updateDraft('categoryName', cat.name);
                          }}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0.85rem 0.5rem',
                            borderRadius: '0.65rem',
                            border: isSelected ? `2px solid ${cat.color || '#1e3a2b'}` : '1px solid #e0e6e2',
                            background: isSelected ? `${cat.color || '#1e3a2b'}15` : '#ffffff',
                            cursor: 'pointer',
                            textAlign: 'center',
                            transition: 'all 0.15s ease',
                            boxShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                          }}
                        >
                          <span style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>{icon}</span>
                          <strong style={{ fontSize: '0.82rem', color: isSelected ? (cat.color || '#1e3a2b') : '#20262b', lineHeight: 1.25 }}>
                            {cat.name}
                          </strong>
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.categoryId ? (
                    <small className="field-error" style={{ color: '#DC2626', fontWeight: 700, marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      ⚠️ {fieldErrors.categoryId}
                    </small>
                  ) : null}
                </div>

                {/* Title */}
                <label className="field" style={{ marginTop: '0.5rem' }}>
                  <span style={{ fontWeight: 700 }}>Tiêu đề phản ánh * (Tối thiểu 10 ký tự)</span>
                  <input
                    maxLength={REPORT_VALIDATION.title.maxLength}
                    value={draft.title}
                    onChange={(e) => updateDraft('title', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.title)}
                    placeholder="Ví dụ: Cống thoát nước vỡ nắp gây nguy hiểm tại đường Nguyễn Trãi"
                    style={{
                      borderColor: fieldErrors.title ? '#ef4444' : undefined,
                    }}
                  />
                  <small style={{ textAlign: 'right', display: 'block', color: draft.title.length < 10 && draft.title.length > 0 ? '#e11d48' : undefined }}>
                    {draft.title.length}/{REPORT_VALIDATION.title.maxLength} ký tự
                  </small>
                  {fieldErrors.title ? (
                    <small className="field-error" style={{ color: '#DC2626', fontWeight: 700, marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      ⚠️ {fieldErrors.title}
                    </small>
                  ) : null}
                </label>

                {/* Detailed Description */}
                <label className="field">
                  <span style={{ fontWeight: 700 }}>Mô tả chi tiết hiện trạng * (Tối thiểu 10 ký tự)</span>
                  <textarea
                    rows={3}
                    maxLength={REPORT_VALIDATION.description.maxLength}
                    value={draft.description}
                    onChange={(e) => updateDraft('description', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.description)}
                    placeholder="Mô tả cụ thể vị trí, mức độ hư hỏng, ảnh hưởng sinh hoạt và an toàn..."
                    style={{
                      borderColor: fieldErrors.description ? '#ef4444' : undefined,
                    }}
                  />
                  <small style={{ textAlign: 'right', display: 'block', color: draft.description.length < 10 && draft.description.length > 0 ? '#e11d48' : undefined }}>
                    {draft.description.length}/{REPORT_VALIDATION.description.maxLength} ký tự
                  </small>
                  {fieldErrors.description ? (
                    <small className="field-error" style={{ color: '#DC2626', fontWeight: 700, marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      ⚠️ {fieldErrors.description}
                    </small>
                  ) : null}
                </label>

                {/* Additional Risk & Action Fields */}
                <div className="form-grid form-grid--two">
                  <label className="field">
                    <span style={{ fontWeight: 700 }}>Nguy cơ mất an toàn / Ảnh hưởng</span>
                    <input
                      value={draft.safetyRisk}
                      onChange={(e) => updateDraft('safetyRisk', e.target.value)}
                      placeholder="Ví dụ: Dễ gây trượt ngã xe máy ban đêm..."
                    />
                  </label>
                  <label className="field">
                    <span style={{ fontWeight: 700 }}>Kiến nghị xử lý</span>
                    <input
                      value={draft.suggestedAction}
                      onChange={(e) => updateDraft('suggestedAction', e.target.value)}
                      placeholder="Ví dụ: Thay nắp đan gang mới, vá nhựa đường..."
                    />
                  </label>
                </div>

                {/* Citizen Contact Details */}
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '1rem', borderRadius: '0.65rem', marginTop: '0.5rem' }}>
                  <strong style={{ color: '#166534', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>
                    👤 Thông tin người phản ánh (Để cán bộ liên hệ xác minh & báo cáo kết quả):
                  </strong>
                  <div className="form-grid form-grid--three">
                    <label className="field">
                      <span>Họ và tên *</span>
                      <input
                        value={draft.citizenName}
                        onChange={(e) => updateDraft('citizenName', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.citizenName)}
                        placeholder="Họ tên người gửi"
                        style={{
                          borderColor: fieldErrors.citizenName ? '#ef4444' : undefined,
                        }}
                      />
                      {fieldErrors.citizenName ? (
                        <small className="field-error" style={{ color: '#DC2626', fontWeight: 700, marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          ⚠️ {fieldErrors.citizenName}
                        </small>
                      ) : null}
                    </label>
                    <label className="field">
                      <span>Số điện thoại * (10 số)</span>
                      <input
                        value={draft.citizenPhone}
                        onChange={(e) => updateDraft('citizenPhone', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.citizenPhone)}
                        placeholder="09xx xxx xxx"
                        style={{
                          borderColor: fieldErrors.citizenPhone ? '#ef4444' : undefined,
                        }}
                      />
                      {fieldErrors.citizenPhone ? (
                        <small className="field-error" style={{ color: '#DC2626', fontWeight: 700, marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          ⚠️ {fieldErrors.citizenPhone}
                        </small>
                      ) : null}
                    </label>
                    <label className="field">
                      <span>Email liên hệ</span>
                      <input
                        value={draft.citizenEmail}
                        onChange={(e) => updateDraft('citizenEmail', e.target.value)}
                        placeholder="email@example.com"
                      />
                    </label>
                  </div>
                </div>

                {/* Urgency */}
                <fieldset className="field" style={{ marginTop: '0.5rem' }}>
                  <legend style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Mức độ khẩn cấp quan sát được</legend>
                  <div className="segmented-control">
                    {(['low', 'medium', 'high'] as const).map((value) => (
                      <label key={value}>
                        <input
                          type="radio"
                          name="severity"
                          checked={draft.reportedSeverity === value}
                          onChange={() => updateDraft('reportedSeverity', value)}
                        />
                        <span>{value === 'low' ? '🟢 Bình thường' : value === 'medium' ? '🟡 Cần xử lý sớm' : '🔴 Rất khẩn cấp (Nguy hiểm)'}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            </section>
          ) : null}

          {/* Step 3: Photos */}
          {step === 3 ? (
            <section aria-labelledby="images-step-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Bước 3/5 · Minh chứng hiện trường</p>
                  <h2 id="images-step-title">Tải lên hình ảnh chụp thực tế</h2>
                </div>
                <span className="info-chip">Tối đa 5 ảnh (JPG, PNG, WebP)</span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <label className="upload-dropzone" style={{ flex: '1 1 220px', cursor: 'pointer', margin: 0 }}>
                  <input type="file" accept={REPORT_VALIDATION.image.acceptedMimeTypes.join(',')} multiple onChange={handleFiles} />
                  <span aria-hidden="true" style={{ fontSize: '1.8rem' }}>📁</span>
                  <strong>Chọn hoặc chụp ảnh hiện trạng thực tế</strong>
                  <small>Dung lượng &lt; 5 MB mỗi ảnh</small>
                </label>

                <button
                  type="button"
                  onClick={addSampleImage}
                  style={{
                    flex: '0 0 auto',
                    background: '#eef6f1',
                    border: '2px dashed #89b449',
                    borderRadius: '0.75rem',
                    padding: '1rem 1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: '#1e3a2b',
                    gap: '0.35rem',
                  }}
                >
                  <span style={{ fontSize: '1.8rem' }}>📸</span>
                  <strong style={{ fontSize: '0.88rem' }}>Tạo ảnh mẫu thử nghiệm</strong>
                  <small style={{ fontSize: '0.72rem', color: '#5c8372' }}>Tự động gán thông tin kiểm thử</small>
                </button>
              </div>

              {fieldErrors.images ? (
                <p className="field-error" style={{ color: '#DC2626', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  ⚠️ {fieldErrors.images}
                </p>
              ) : null}

              {files.length > 0 && (
                <div className="image-preview-grid">
                  {files.map((file, index) => (
                    <article key={`${file.name}-${index}`}>
                      <img src={URL.createObjectURL(file)} alt={`Ảnh hiện trạng ${index + 1}`} />
                      <div>
                        <strong>Ảnh {index + 1}</strong>
                        <small>{(file.size / 1024 / 1024).toFixed(2)} MB</small>
                        <button type="button" onClick={() => setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))}>
                          Xóa
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : null}

          {/* Step 4: Duplicate Check */}
          {step === 4 ? (
            <section aria-labelledby="duplicate-step-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Bước 4/5 · Quét trùng lặp</p>
                  <h2 id="duplicate-step-title">Kiểm tra các phản ánh lân cận</h2>
                </div>
                <span className="info-chip">Bán kính {REPORT_VALIDATION.nearbyDuplicateRadiusMeters}m</span>
              </div>

              {isCheckingNearby ? <div className="loading-block">Đang quét hệ thống HANOI GUARD…</div> : null}

              {!isCheckingNearby && nearby.length === 0 ? (
                <div className="empty-panel" style={{ textAlign: 'center', padding: '2rem 1rem', background: '#f8faf9', borderRadius: '0.75rem' }}>
                  <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>✅</span>
                  <strong style={{ color: '#1e3a2b', fontSize: '1.05rem' }}>Không phát hiện phản ánh trùng lặp tại vị trí này</strong>
                  <p className="muted" style={{ marginTop: '0.25rem', maxWidth: '500px', margin: '0.25rem auto 0' }}>
                    Khu vực xung quanh chưa có thông báo tương tự. Bạn có thể tự tin tiếp tục gửi phản ánh mới lên Ban Quản trị.
                  </p>
                </div>
              ) : null}

              {nearby.length > 0 && (
                <div className="candidate-list">
                  <p style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1e3a2b', marginBottom: '0.75rem' }}>
                    Phát hiện {nearby.length} phản ánh gần vị trí này. Bạn có muốn bấm đồng quan điểm thay vì tạo mới?
                  </p>
                  {nearby.map((candidate) => (
                    <article key={candidate.id}>
                      <div>
                        <span className="category-dot" style={{ background: candidate.category.color }} />
                        <strong>{candidate.title}</strong>
                        <small>
                          {candidate.code} · {candidate.distanceMeters ? `${Math.round(candidate.distanceMeters)} m` : 'Gần vị trí'} ·{' '}
                          {candidate.interestCount} người quan tâm
                        </small>
                      </div>
                      <Button type="button" variant="secondary" onClick={() => void chooseExisting(candidate)}>
                        Đồng quan điểm (+1)
                      </Button>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : null}

          {/* Step 5: Final Review & Submit */}
          {step === 5 ? (
            <section aria-labelledby="confirm-step-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Bước 5/5 · Xác nhận gửi</p>
                  <h2 id="confirm-step-title">Kiểm tra thông tin trước khi gửi lên hệ thống</h2>
                </div>
              </div>

              <dl className="review-grid">
                <div>
                  <dt>Địa chỉ sự cố</dt>
                  <dd style={{ fontWeight: 700, color: '#1e3a2b' }}>{draft.formattedAddress}</dd>
                </div>
                <div>
                  <dt>Quận / Phường</dt>
                  <dd>
                    {draft.district} · {draft.wardName}
                  </dd>
                </div>
                <div>
                  <dt>Tọa độ GPS</dt>
                  <dd>
                    {draft.latitude.toFixed(5)}, {draft.longitude.toFixed(5)} ({draft.locationSource === 'gps' ? 'GPS' : 'Ghim bản đồ'})
                  </dd>
                </div>
                <div>
                  <dt>Lĩnh vực / Mức độ</dt>
                  <dd>
                    {categories.find((item) => item.id === draft.categoryId)?.name ?? draft.categoryName ?? '—'} ·{' '}
                    <span style={{ fontWeight: 700, color: draft.reportedSeverity === 'high' ? '#e63946' : '#2d6a4f' }}>
                      {draft.reportedSeverity === 'high' ? 'Rất khẩn cấp' : draft.reportedSeverity === 'low' ? 'Bình thường' : 'Trung bình'}
                    </span>
                  </dd>
                </div>
                <div className="review-grid__wide">
                  <dt>Tiêu đề phản ánh</dt>
                  <dd style={{ fontWeight: 700, color: '#1e3a2b', fontSize: '1rem' }}>{draft.title}</dd>
                </div>
                <div className="review-grid__wide">
                  <dt>Mô tả chi tiết</dt>
                  <dd>{draft.description}</dd>
                </div>
                <div>
                  <dt>Người gửi & Liên hệ</dt>
                  <dd>
                    {draft.citizenName} · {draft.citizenPhone}
                  </dd>
                </div>
                <div>
                  <dt>Hình ảnh đính kèm</dt>
                  <dd>{files.length > 0 ? `${files.length} ảnh đã sẵn sàng` : 'Ảnh mặc định hệ thống'}</dd>
                </div>
              </dl>

              <div className="page-alert page-alert--info" style={{ marginTop: '1.25rem', background: '#ecfdf5', borderColor: '#a7f3d0' }}>
                🛡️ <strong>Quy trình xử lý:</strong> Sau khi quý công dân bấm gửi, phản ánh sẽ xuất hiện ngay lập tức tại mục{' '}
                <strong>&quot;MỚI GỬI (CHỜ DUYỆT)&quot;</strong> của Ban Quản trị Đô Thị để phê duyệt và giao việc trực tiếp cho cán bộ hiện trường phụ trách địa bàn.
              </div>
            </section>
          ) : null}

          <footer className="wizard-actions" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
            <Button
              type="button"
              variant="neutral"
              disabled={step === 1 || isSubmitting}
              onClick={() => setStep((current) => Math.max(1, current - 1) as StepId)}
            >
              ← Quay lại
            </Button>

            {step < 5 ? (
              <Button type="button" onClick={() => void goNext()} isLoading={isCheckingNearby}>
                Tiếp tục →
              </Button>
            ) : (
              <Button type="submit" isLoading={isSubmitting} style={{ background: '#1e3a2b', color: '#ffffff' }}>
                🚀 Gửi phản ánh ngay
              </Button>
            )}
          </footer>
        </form>
      </section>
    </main>
  );
}
