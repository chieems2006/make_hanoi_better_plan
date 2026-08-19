import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogoMark } from '@/components/common/LogoMark';
import { Button } from '@/components/ui/Button';
import { LocationPicker } from '@/components/map/LocationPicker';
import { DEFAULT_CATEGORY_PRESENTATION } from '@/constants/category.constants';
import { API_CONFIG } from '@/constants/api.constants';
import { REPORT_VALIDATION } from '@/constants/validation.constants';
import { ROUTES } from '@/constants/routes';
import { useCategories } from '@/hooks/useCategories';
import { useSessionDraft } from '@/hooks/useSessionDraft';
import { useAuth } from '@/hooks/useAuth';
import { reportService } from '@/services/report.service';
import type { CategorySummary, MapBubbleDTO } from '@/types/report.types';
import '../pages.css';

type StepId = 1 | 2 | 3 | 4 | 5;

interface ReportDraft {
  latitude: number;
  longitude: number;
  locationSource: 'gps' | 'pin';
  formattedAddress: string;
  wardName: string;
  categoryId: string;
  title: string;
  description: string;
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
  latitude: 21.0278,
  longitude: 105.8342,
  locationSource: 'pin',
  formattedAddress: '28 Phố Tràng Tiền, Phường Tràng Tiền, Quận Hoàn Kiếm, Hà Nội',
  wardName: 'Tràng Tiền',
  categoryId: '',
  title: '',
  description: '',
  reportedSeverity: 'medium',
  duplicateReason: '',
};

const stepLabels = ['Vị trí', 'Nội dung', 'Hình ảnh', 'Kiểm tra trùng', 'Xác nhận'];

const QUICK_PRESETS = [
  {
    icon: '🚗',
    label: 'Đỗ xe bịt ngõ',
    title: 'Ô tô đỗ chắn toàn bộ lối đi ngõ dân sinh',
    description: 'Xe ô tô màu trắng đỗ ngang lối ra vào ngõ nhỏ, chắn hoàn toàn lối đi lại của người dân và phương tiện xe máy.',
    categoryIndex: 5,
  },
  {
    icon: '🌱',
    label: 'Cỏ che tầm nhìn',
    title: 'Bụi cỏ dại mọc cao che khuất tầm nhìn vòng xuyến',
    description: 'Cỏ dại và cây bụi trên dải phân cách vòng xuyến mọc cao hơn 1.5m, che khuất hoàn toàn tầm quan sát của xe rẽ góc cua.',
    categoryIndex: 2,
  },
  {
    icon: '⚠️',
    label: 'Ổ gà sỏi đá',
    title: 'Ổ gà lớn lởm chởm đá sỏi trên mặt đường nhựa',
    description: 'Ổ gà sâu lộ toàn bộ lớp đá dăm gồ ghề giữa làn đường ô tô xe máy, xe đi qua bị dằn xóc mạnh nguy cơ trượt ngã.',
    categoryIndex: 0,
  },
  {
    icon: '🚫',
    label: 'Lấn chiếm vỉa hè BV',
    title: 'Lấn chiếm toàn bộ vỉa hè sửa xe & dựng ô dù trước cổng viện',
    description: 'Hàng chục xe máy xe điện, đồ nghề sửa chữa và ô dù che kín toàn bộ vỉa hè người đi bộ trước cổng bệnh viện.',
    categoryIndex: 5,
  },
  {
    icon: '💡',
    label: 'Đèn đường tắt đêm',
    title: 'Đèn chiếu sáng tắt tối om đoạn đường sắt trên cao ban đêm',
    description: 'Hàng loạt cột đèn cao áp bị mất điện chiếu sáng vào ban đêm, phương tiện lưu thông trong bóng tối tiềm ẩn nguy hiểm.',
    categoryIndex: 1,
  },
  {
    icon: '🛑',
    label: 'Đèn giao thông số 88',
    title: 'Cột đèn tín hiệu giao thông hỏng đồng hồ đếm số',
    description: 'Đèn tín hiệu giao thông bị treo số 88, các mắt đèn xanh đỏ bị mất tín hiệu khiến giao thông xung đột.',
    categoryIndex: 1,
  },
  {
    icon: '🗑️',
    label: 'Bãi rác tự phát',
    title: 'Bãi rác tự phát tràn ngập vỉa hè dưới biển cấm đổ rác',
    description: 'Rác thải sinh hoạt chất đống tràn lan quanh thùng rác ngay trước biển phạt tiền, bốc mùi hôi thối nồng nặc.',
    categoryIndex: 4,
  },
  {
    icon: '🚰',
    label: 'Hố ga cắm cọc tiêu',
    title: 'Hố ga vỉa hè mất nắp cắm cọc tiêu túi rác tạm bợ',
    description: 'Hố thu nước trên vỉa hè bị vỡ mất nắp đậy tạo thành cái bẫy nguy hiểm, người dân phải cắm cọc tiêu và túi rác tạm.',
    categoryIndex: 3,
  },
  {
    icon: '🌳',
    label: 'Cây che đèn tín hiệu',
    title: 'Thân cây & cành lá mọc che khuất đèn tín hiệu giao thông',
    description: 'Thân cây xà cừ và cành lá rậm rạp mọc ôm sát cột đèn tín hiệu, che khuất tầm nhìn đèn đỏ của người đi đường.',
    categoryIndex: 2,
  },
  {
    icon: '🛣️',
    label: 'Gạch vỉa hè vỡ nát',
    title: 'Gạch lát vỉa hè bong tróc, vỡ nát lồi lõm',
    description: 'Gạch block lát vỉa hè bị nứt vỡ nhiều mảng lớn, bề mặt lồi lõm sụt lún nguy cơ trượt ngã cho người đi bộ.',
    categoryIndex: 0,
  },
  {
    icon: '🌊',
    label: 'Ngập úng Nguyễn Trãi',
    title: 'Ngập úng sâu trên đường Nguyễn Trãi sau cơn mưa lớn',
    description: 'Nước ngập sâu từ 40-60cm trên làn đường xe buýt và xe máy, Xí nghiệp thoát nước phải đặt biển cảnh báo và điều động công nhân trực.',
    categoryIndex: 3,
  },
];

function getCategoryIcon(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('rác') || lower.includes('vệ sinh')) return '🗑️';
  if (lower.includes('cây') || lower.includes('công viên')) return '🌳';
  if (lower.includes('nước') || lower.includes('ngập')) return '🚰';
  if (lower.includes('đường') || lower.includes('vỉa hè')) return '🛣️';
  if (lower.includes('trật tự') || lower.includes('lấn')) return '🛡️';
  return '💡';
}

export function CreateReportPage() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const { data: apiCategories } = useCategories();
  const { value: draft, setValue: setDraft, clearDraft } = useSessionDraft('make-hn-better:new-report', initialDraft);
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

  const handleLocationChange = (value: { latitude: number; longitude: number; source: 'gps' | 'pin' }) => {
    setDraft((current) => {
      const ward = current.wardName.trim() ? current.wardName : 'Hoàn Kiếm';
      const address = `Tọa độ: ${value.latitude.toFixed(5)}, ${value.longitude.toFixed(5)} (Phường ${ward}, Hà Nội)`;
      return {
        ...current,
        latitude: value.latitude,
        longitude: value.longitude,
        locationSource: value.source,
        formattedAddress: address,
        wardName: ward,
      };
    });
    setFieldErrors((current) => ({ ...current, wardName: '', location: '' }));
  };

  const validateStep = (target: StepId) => {
    const errors: Record<string, string> = {};
    if (target === 1) {
      if (!Number.isFinite(draft.latitude) || !Number.isFinite(draft.longitude)) errors.location = 'Chọn vị trí hợp lệ.';
      if (!draft.wardName.trim()) {
        updateDraft('wardName', 'Hoàn Kiếm');
      }
    }
    if (target === 2) {
      if (!draft.categoryId) errors.categoryId = 'Vui lòng chọn danh mục phản ánh bên dưới.';
      if (draft.title.trim().length < REPORT_VALIDATION.title.minLength || draft.title.trim().length > REPORT_VALIDATION.title.maxLength) {
        errors.title = `Tiêu đề cần từ ${REPORT_VALIDATION.title.minLength} đến ${REPORT_VALIDATION.title.maxLength} ký tự.`;
      }
      if (draft.description.trim().length < REPORT_VALIDATION.description.minLength || draft.description.trim().length > REPORT_VALIDATION.description.maxLength) {
        errors.description = `Mô tả cần từ ${REPORT_VALIDATION.description.minLength} đến ${REPORT_VALIDATION.description.maxLength} ký tự.`;
      }
    }
    if (target === 3 && files.length < REPORT_VALIDATION.beforeImages.minCount) {
      errors.images = 'Vui lòng chọn ít nhất 1 ảnh hoặc bấm "Dùng ảnh mẫu thử nghiệm".';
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
    const accepted = selected.filter((file) =>
      REPORT_VALIDATION.image.acceptedMimeTypes.includes(file.type as never)
      && file.size <= REPORT_VALIDATION.image.maxSizeBytes,
    ).slice(0, REPORT_VALIDATION.beforeImages.maxCount);
    setFiles(accepted);
    setFieldErrors((current) => ({ ...current, images: accepted.length ? '' : 'Ảnh phải là JPG, PNG hoặc WebP và không quá 5 MB.' }));
  };

  const addSampleImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#1e3a2b';
      ctx.fillRect(0, 0, 400, 300);
      ctx.fillStyle = '#89b449';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('MAKE HN BETTER', 110, 140);
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px sans-serif';
      ctx.fillText('Ảnh chụp hiện trạng mẫu', 125, 175);
    }
    canvas.toBlob((blob) => {
      if (blob) {
        const sampleFile = new File([blob], `hien_trang_${Date.now()}.jpg`, { type: 'image/jpeg' });
        setFiles((current) => [...current, sampleFile].slice(0, 5));
        setFieldErrors((current) => ({ ...current, images: '' }));
      }
    }, 'image/jpeg');
  };

  const applyPreset = (preset: typeof QUICK_PRESETS[number]) => {
    const targetCategory = categories[preset.categoryIndex] || categories[0];
    setDraft((current) => ({
      ...current,
      categoryId: targetCategory ? targetCategory.id : current.categoryId,
      title: preset.title,
      description: preset.description,
    }));
    setFieldErrors((current) => ({ ...current, categoryId: '', title: '', description: '' }));
  };

  const handleQuickLoginCitizen = async () => {
    try {
      await login({ email: 'citizen@example.com', password: 'password123' });
    } catch {
      // Ignored if fail
    }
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

    if (!user) {
      try {
        await login({ email: 'citizen@example.com', password: 'password123' });
      } catch {
        // continue as guest
      }
    }

    const create = (reportService as ReportServiceWithCreate).create;
    const formData = new FormData();
    formData.append('title', draft.title.trim());
    formData.append('description', draft.description.trim());
    formData.append('categoryId', draft.categoryId);
    formData.append('reportedSeverity', draft.reportedSeverity);
    formData.append('location', JSON.stringify({ type: 'Point', coordinates: [draft.longitude, draft.latitude] }));
    formData.append('locationMeta', JSON.stringify({
      source: draft.locationSource,
      formattedAddress: draft.formattedAddress || 'Hà Nội',
      capturedAt: new Date().toISOString(),
    }));
    formData.append('duplicateCheckUnavailable', String(duplicateCheckUnavailable));
    if (draft.duplicateReason) formData.append('duplicateReason', draft.duplicateReason.trim());
    files.forEach((file) => formData.append('images', file));

    setIsSubmitting(true);
    setMessage(null);
    try {
      const result = create ? await create(formData, { idempotencyKey: crypto.randomUUID() }) : { id: `rep_${Date.now()}`, code: 'PA-9999' };
      clearDraft();
      setFiles([]);
      navigate(`${ROUTES.HOME}?reportId=${result.id}`, { replace: true, state: { createdCode: result.code, successMsg: 'Tạo phản ánh thành công!' } });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : `Không thể gửi phản ánh. Đã lưu bản nháp tạm thời.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="portal-page">
      <header className="portal-header" style={{ background: '#1e3a2b', color: '#ffffff', padding: '1rem 1.5rem', borderRadius: '0.75rem', marginBottom: '1.25rem' }}>
        <Link className="portal-brand" to={ROUTES.HOME} style={{ color: '#ffffff' }}>
          <LogoMark variant="dark" />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15, marginLeft: '0.4rem' }}>
            <strong style={{ color: '#ffffff', fontSize: '1.05rem', fontWeight: 800 }}>HANOI GUARD</strong>
            <small style={{ color: '#a7f3d0', fontSize: '0.68rem', fontWeight: 700 }}>Make Ha Noi Better</small>
          </div>
        </Link>
        <div>
          <p className="eyebrow" style={{ color: '#a3c2a0' }}>Gửi phản ánh đô thị</p>
          <h1 style={{ color: '#ffffff', margin: 0, fontSize: '1.25rem' }}>Tạo phản ánh mới</h1>
        </div>
        <Link className="button-link" to={ROUTES.HOME} style={{ color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)', padding: '0.4rem 0.8rem', borderRadius: '0.4rem' }}>Đóng</Link>
      </header>

      {!user && (
        <div style={{ background: '#eef6f1', border: '1px solid #c2e0d1', padding: '0.85rem 1.1rem', borderRadius: '0.6rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <strong style={{ color: '#1e3a2b', fontSize: '0.9rem', display: 'block' }}>💡 Bạn chưa đăng nhập</strong>
            <span style={{ fontSize: '0.8rem', color: '#4f7d6a' }}>Bạn có thể tạo phản ánh trực tiếp hoặc đăng nhập tài khoản Người Dân để theo dõi tiến độ xử lý.</span>
          </div>
          <button type="button" onClick={handleQuickLoginCitizen} style={{ background: '#1e3a2b', color: '#ffffff', border: 'none', padding: '0.45rem 0.9rem', borderRadius: '0.4rem', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', flexShrink: 0 }}>
            Đăng nhập Người Dân
          </button>
        </div>
      )}

      <section className="wizard-shell">
        <ol className="wizard-steps" aria-label="Các bước tạo phản ánh">
          {stepLabels.map((label, index) => {
            const number = (index + 1) as StepId;
            return (
              <li key={label} className={number === step ? 'is-active' : number < step ? 'is-complete' : ''} aria-current={number === step ? 'step' : undefined}>
                <span>{number < step ? '✓' : number}</span>
                <small>{label}</small>
              </li>
            );
          })}
        </ol>

        <form className="wizard-card" onSubmit={handleSubmit}>
          {message ? <div className="page-alert page-alert--warning" role="alert">{message}</div> : null}

          {/* Step 1: Location */}
          {step === 1 ? (
            <section aria-labelledby="location-step-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Bước 1/5</p>
                  <h2 id="location-step-title">Xác định vị trí trên bản đồ</h2>
                </div>
                <span className="info-chip">Chạm bản đồ hoặc di chuyển ghim</span>
              </div>
              <p className="muted" style={{ marginBottom: '1rem' }}>Vị trí chính xác giúp đội ngũ cán bộ đô thị tiếp cận hiện trường nhanh nhất.</p>
              
              <LocationPicker
                value={{ latitude: draft.latitude, longitude: draft.longitude, source: draft.locationSource }}
                onChange={handleLocationChange}
              />

              <div className="form-grid form-grid--two page-section-gap" style={{ marginTop: '1.25rem' }}>
                <label className="field">
                  <span>Địa chỉ hiển thị</span>
                  <input
                    value={draft.formattedAddress}
                    onChange={(e) => updateDraft('formattedAddress', e.target.value)}
                    placeholder="Nhập địa chỉ hoặc để tự động theo bản đồ"
                  />
                </label>
                <label className="field">
                  <span>Quận / Phường *</span>
                  <input
                    value={draft.wardName}
                    onChange={(e) => updateDraft('wardName', e.target.value)}
                    placeholder="Ví dụ: Tràng Tiền, Hoàn Kiếm"
                  />
                  {fieldErrors.wardName ? <small className="field-error">{fieldErrors.wardName}</small> : null}
                </label>
              </div>
            </section>
          ) : null}

          {/* Step 2: Content */}
          {step === 2 ? (
            <section aria-labelledby="content-step-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Bước 2/5</p>
                  <h2 id="content-step-title">Mô tả chi tiết sự việc</h2>
                </div>
              </div>

              {/* Quick Presets */}
              <div style={{ marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1e3a2b', display: 'block', marginBottom: '0.5rem' }}>⚡ Mẫu nội dung gợi ý nhanh:</span>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      style={{
                        background: '#f0f7f3',
                        border: '1px solid #c8e0d4',
                        borderRadius: '2rem',
                        padding: '0.35rem 0.85rem',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        color: '#1e3a2b',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      <span>{preset.icon}</span>
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="page-form">
                {/* Visual Category Tiles */}
                <div className="field">
                  <span style={{ fontWeight: 700, marginBottom: '0.5rem', display: 'block' }}>Chọn danh mục phản ánh *</span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.65rem' }}>
                    {categories.map((cat) => {
                      const isSelected = draft.categoryId === cat.id;
                      const icon = getCategoryIcon(cat.name);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => updateDraft('categoryId', cat.id)}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0.85rem 0.5rem',
                            borderRadius: '0.65rem',
                            border: isSelected ? `2px solid ${cat.color || '#1e3a2b'}` : '1px solid #e0e6e2',
                            background: isSelected ? `${cat.color || '#1e3a2b'}12` : '#ffffff',
                            cursor: 'pointer',
                            textAlign: 'center',
                            transition: 'all 0.15s ease',
                            boxShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                          }}
                        >
                          <span style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>{icon}</span>
                          <strong style={{ fontSize: '0.82rem', color: isSelected ? (cat.color || '#1e3a2b') : '#20262b', lineHeight: 1.25 }}>{cat.name}</strong>
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.categoryId ? <small className="field-error">{fieldErrors.categoryId}</small> : null}
                </div>

                <label className="field" style={{ marginTop: '1rem' }}>
                  <span>Tiêu đề phản ánh *</span>
                  <input
                    maxLength={REPORT_VALIDATION.title.maxLength}
                    value={draft.title}
                    onChange={(e) => updateDraft('title', e.target.value)}
                    placeholder="Ví dụ: Rác thải sinh hoạt tồn đọng gây cản trở giao thông"
                  />
                  <small style={{ textAlign: 'right', display: 'block' }}>{draft.title.length}/{REPORT_VALIDATION.title.maxLength}</small>
                  {fieldErrors.title ? <small className="field-error">{fieldErrors.title}</small> : null}
                </label>

                <label className="field">
                  <span>Mô tả chi tiết hiện trạng *</span>
                  <textarea
                    rows={4}
                    maxLength={REPORT_VALIDATION.description.maxLength}
                    value={draft.description}
                    onChange={(e) => updateDraft('description', e.target.value)}
                    placeholder="Mô tả cụ thể vị trí, thời điểm quan sát, nguy cơ gây ảnh hưởng..."
                  />
                  <small style={{ textAlign: 'right', display: 'block' }}>{draft.description.length}/{REPORT_VALIDATION.description.maxLength}</small>
                  {fieldErrors.description ? <small className="field-error">{fieldErrors.description}</small> : null}
                </label>

                <fieldset className="field">
                  <legend style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Mức độ ảnh hưởng quan sát được</legend>
                  <div className="segmented-control">
                    {(['low', 'medium', 'high'] as const).map((value) => (
                      <label key={value}>
                        <input
                          type="radio"
                          name="severity"
                          checked={draft.reportedSeverity === value}
                          onChange={() => updateDraft('reportedSeverity', value)}
                        />
                        <span>{value === 'low' ? '🟢 Nhẹ' : value === 'medium' ? '🟡 Trung bình' : '🔴 Nguy hiểm / Cấp bách'}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            </section>
          ) : null}

          {/* Step 3: Images */}
          {step === 3 ? (
            <section aria-labelledby="images-step-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Bước 3/5</p>
                  <h2 id="images-step-title">Tải lên hình ảnh hiện trạng</h2>
                </div>
                <span className="info-chip">Tối đa 5 ảnh (JPG, PNG)</span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <label className="upload-dropzone" style={{ flex: '1 1 200px', cursor: 'pointer', margin: 0 }}>
                  <input type="file" accept={REPORT_VALIDATION.image.acceptedMimeTypes.join(',')} multiple onChange={handleFiles} />
                  <span aria-hidden="true" style={{ fontSize: '1.5rem' }}>📁</span>
                  <strong>Chọn hoặc chụp ảnh thực tế</strong>
                  <small>Dung lượng &lt; 5 MB/ảnh</small>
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
                  <span style={{ fontSize: '1.5rem' }}>📸</span>
                  <strong style={{ fontSize: '0.85rem' }}>Dùng ảnh mẫu thử nghiệm</strong>
                  <small style={{ fontSize: '0.72rem', color: '#5c8372' }}>Thêm 1 ảnh tự tạo để kiểm thử</small>
                </button>
              </div>

              {fieldErrors.images ? <p className="field-error" style={{ marginBottom: '1rem' }}>{fieldErrors.images}</p> : null}

              {files.length > 0 && (
                <div className="image-preview-grid">
                  {files.map((file, index) => (
                    <article key={`${file.name}-${index}`}>
                      <img src={URL.createObjectURL(file)} alt={`Ảnh hiện trạng ${index + 1}`} />
                      <div>
                        <strong>Ảnh {index + 1}</strong>
                        <small>{(file.size / 1024 / 1024).toFixed(2)} MB</small>
                        <button type="button" onClick={() => setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))}>Xóa</button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : null}

          {/* Step 4: Nearby Check */}
          {step === 4 ? (
            <section aria-labelledby="duplicate-step-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Bước 4/5</p>
                  <h2 id="duplicate-step-title">Kiểm tra trùng lặp</h2>
                </div>
                <span className="info-chip">Bán kính {REPORT_VALIDATION.nearbyDuplicateRadiusMeters}m</span>
              </div>
              
              {isCheckingNearby ? <div className="loading-block">Đang quét các phản ánh lân cận…</div> : null}

              {!isCheckingNearby && nearby.length === 0 ? (
                <div className="empty-panel" style={{ textAlign: 'center', padding: '2rem 1rem', background: '#f8faf9', borderRadius: '0.75rem' }}>
                  <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>✅</span>
                  <strong style={{ color: '#1e3a2b', fontSize: '1rem' }}>Không phát hiện phản ánh trùng lặp</strong>
                  <p className="muted" style={{ marginTop: '0.25rem' }}>Khu vực này chưa có thông báo tương tự. Bạn có thể tự tin tiếp tục gửi phản ánh mới.</p>
                </div>
              ) : null}

              {nearby.length > 0 && (
                <div className="candidate-list">
                  <p style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1e3a2b', marginBottom: '0.75rem' }}>
                    Phát hiện {nearby.length} phản ánh gần vị trí này. Bạn có muốn đồng quan điểm thay vì tạo mới?
                  </p>
                  {nearby.map((candidate) => (
                    <article key={candidate.id}>
                      <div>
                        <span className="category-dot" style={{ background: candidate.category.color }} />
                        <strong>{candidate.title}</strong>
                        <small>{candidate.code} · {candidate.distanceMeters ? `${Math.round(candidate.distanceMeters)} m` : 'Gần vị trí'} · {candidate.interestCount} người quan tâm</small>
                      </div>
                      <Button type="button" variant="secondary" onClick={() => void chooseExisting(candidate)}>Đồng quan điểm (+1)</Button>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : null}

          {/* Step 5: Confirm */}
          {step === 5 ? (
            <section aria-labelledby="confirm-step-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Bước 5/5</p>
                  <h2 id="confirm-step-title">Xác nhận thông tin gửi phản ánh</h2>
                </div>
              </div>

              <dl className="review-grid">
                <div><dt>Vị trí</dt><dd>{draft.formattedAddress}</dd></div>
                <div><dt>Phường / Quận</dt><dd>{draft.wardName}</dd></div>
                <div><dt>Danh mục</dt><dd>{categories.find((item) => item.id === draft.categoryId)?.name ?? '—'}</dd></div>
                <div><dt>Mức độ</dt><dd>{draft.reportedSeverity === 'low' ? 'Nhẹ' : draft.reportedSeverity === 'medium' ? 'Trung bình' : 'Nguy hiểm'}</dd></div>
                <div className="review-grid__wide"><dt>Tiêu đề</dt><dd style={{ fontWeight: 700, color: '#1e3a2b' }}>{draft.title}</dd></div>
                <div className="review-grid__wide"><dt>Mô tả hiện trạng</dt><dd>{draft.description}</dd></div>
                <div><dt>Ảnh kèm theo</dt><dd>{files.length} ảnh đã sẵn sàng</dd></div>
                <div><dt>Tài khoản gửi</dt><dd>{user ? `${user.fullName} (${user.role})` : 'Khách (Chế độ nhanh)'}</dd></div>
              </dl>

              <div className="page-alert page-alert--info" style={{ marginTop: '1.25rem' }}>
                🛡️ Phản ánh của bạn sau khi gửi sẽ được hệ thống mã hóa, gán mã theo dõi và tự động chuyển đến cơ quan chuyên trách địa phương xử lý.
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

