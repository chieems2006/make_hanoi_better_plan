import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { LocationPicker } from '@/components/map/LocationPicker';
import { DEFAULT_CATEGORY_PRESENTATION } from '@/constants/category.constants';
import { API_CONFIG } from '@/constants/api.constants';
import { REPORT_VALIDATION } from '@/constants/validation.constants';
import { ROUTES } from '@/constants/routes';
import { useCategories } from '@/hooks/useCategories';
import { useSessionDraft } from '@/hooks/useSessionDraft';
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
  formattedAddress: '',
  wardName: '',
  categoryId: '',
  title: '',
  description: '',
  reportedSeverity: 'medium',
  duplicateReason: '',
};

const stepLabels = ['Vị trí', 'Nội dung', 'Hình ảnh', 'Kiểm tra trùng', 'Xác nhận'];

export function CreateReportPage() {
  const navigate = useNavigate();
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

  const validateStep = (target: StepId) => {
    const errors: Record<string, string> = {};
    if (target === 1) {
      if (!Number.isFinite(draft.latitude) || !Number.isFinite(draft.longitude)) errors.location = 'Chọn vị trí hợp lệ.';
      if (!draft.wardName.trim()) errors.wardName = 'Backend cần xác nhận vị trí thuộc phường đang hỗ trợ.';
    }
    if (target === 2) {
      if (!draft.categoryId) errors.categoryId = 'Chọn danh mục phản ánh.';
      if (draft.title.trim().length < REPORT_VALIDATION.title.minLength || draft.title.trim().length > REPORT_VALIDATION.title.maxLength) {
        errors.title = `Tiêu đề từ ${REPORT_VALIDATION.title.minLength}-${REPORT_VALIDATION.title.maxLength} ký tự.`;
      }
      if (draft.description.trim().length < REPORT_VALIDATION.description.minLength || draft.description.trim().length > REPORT_VALIDATION.description.maxLength) {
        errors.description = `Mô tả từ ${REPORT_VALIDATION.description.minLength}-${REPORT_VALIDATION.description.maxLength} ký tự.`;
      }
    }
    if (target === 3 && files.length < REPORT_VALIDATION.beforeImages.minCount) {
      errors.images = 'Cần ít nhất một ảnh hiện trạng.';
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

  const chooseExisting = async (candidate: NearbyCandidate) => {
    const addInterest = (reportService as ReportServiceWithCreate).addInterest;
    if (!addInterest) {
      setMessage('Chưa có reportService.addInterest để nối POST /reports/:id/interests.');
      return;
    }
    await addInterest(candidate.id, 'nearby_duplicate');
    navigate(`${ROUTES.HOME}?reportId=${candidate.id}`);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const create = (reportService as ReportServiceWithCreate).create;
    if (!create) {
      setMessage('Chưa có reportService.create. Hãy bổ sung service multipart cho POST /reports trước khi tích hợp backend.');
      return;
    }

    const formData = new FormData();
    formData.append('title', draft.title.trim());
    formData.append('description', draft.description.trim());
    formData.append('categoryId', draft.categoryId);
    formData.append('reportedSeverity', draft.reportedSeverity);
    formData.append('location', JSON.stringify({ type: 'Point', coordinates: [draft.longitude, draft.latitude] }));
    formData.append('locationMeta', JSON.stringify({
      source: draft.locationSource,
      formattedAddress: draft.formattedAddress || undefined,
      capturedAt: new Date().toISOString(),
    }));
    formData.append('duplicateCheckUnavailable', String(duplicateCheckUnavailable));
    if (draft.duplicateReason) formData.append('duplicateReason', draft.duplicateReason.trim());
    files.forEach((file) => formData.append('images', file));

    setIsSubmitting(true);
    setMessage(null);
    try {
      const result = await create(formData, { idempotencyKey: crypto.randomUUID() });
      clearDraft();
      setFiles([]);
      navigate(`${ROUTES.HOME}?reportId=${result.id}`, { replace: true, state: { createdCode: result.code } });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : `Không thể gửi phản ánh. Timeout upload tối thiểu ${API_CONFIG.uploadTimeoutMs / 1000} giây.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="portal-page">
      <header className="portal-header">
        <Link className="portal-brand" to={ROUTES.HOME}><span>HN</span><strong>Make HN Better</strong></Link>
        <div><p className="eyebrow">Phản ánh mới</p><h1>Tạo phản ánh đô thị</h1></div>
        <Link className="button-link" to={ROUTES.HOME}>Đóng</Link>
      </header>

      <section className="wizard-shell">
        <ol className="wizard-steps" aria-label="Các bước tạo phản ánh">
          {stepLabels.map((label, index) => {
            const number = (index + 1) as StepId;
            return <li key={label} className={number === step ? 'is-active' : number < step ? 'is-complete' : ''} aria-current={number === step ? 'step' : undefined}><span>{number < step ? '✓' : number}</span><small>{label}</small></li>;
          })}
        </ol>

        <form className="wizard-card" onSubmit={handleSubmit}>
          {message ? <div className="page-alert page-alert--warning" role="alert">{message}</div> : null}

          {step === 1 ? (
            <section aria-labelledby="location-step-title">
              <div className="section-heading"><div><p className="eyebrow">Bước 1/5</p><h2 id="location-step-title">Chọn vị trí chính xác</h2></div><span className="info-chip">GeoJSON [longitude, latitude]</span></div>
              <p className="muted">Chạm bản đồ hoặc kéo ghim. Tọa độ là dữ liệu gốc; địa chỉ chỉ dùng để hiển thị.</p>
              <LocationPicker
                value={{ latitude: draft.latitude, longitude: draft.longitude, source: draft.locationSource }}
                onChange={(value) => setDraft((current) => ({ ...current, latitude: value.latitude, longitude: value.longitude, locationSource: value.source }))}
              />
              <div className="form-grid form-grid--two page-section-gap">
                <label className="field"><span>Địa chỉ hiển thị</span><input value={draft.formattedAddress} onChange={(e) => updateDraft('formattedAddress', e.target.value)} placeholder="Địa chỉ reverse geocoding (có thể để trống nếu lỗi)" /></label>
                <label className="field"><span>Phường được backend xác nhận *</span><input value={draft.wardName} onChange={(e) => updateDraft('wardName', e.target.value)} placeholder="Ví dụ: Hoàn Kiếm" />{fieldErrors.wardName ? <small className="field-error">{fieldErrors.wardName}</small> : null}</label>
              </div>
            </section>
          ) : null}

          {step === 2 ? (
            <section aria-labelledby="content-step-title">
              <div className="section-heading"><div><p className="eyebrow">Bước 2/5</p><h2 id="content-step-title">Mô tả vấn đề</h2></div></div>
              <div className="page-form">
                <label className="field"><span>Danh mục *</span><select value={draft.categoryId} onChange={(e) => updateDraft('categoryId', e.target.value)}><option value="">Chọn danh mục</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>{fieldErrors.categoryId ? <small className="field-error">{fieldErrors.categoryId}</small> : null}</label>
                <label className="field"><span>Tiêu đề *</span><input maxLength={REPORT_VALIDATION.title.maxLength} value={draft.title} onChange={(e) => updateDraft('title', e.target.value)} placeholder="Tóm tắt vấn đề trong một câu" /><small>{draft.title.length}/{REPORT_VALIDATION.title.maxLength}</small>{fieldErrors.title ? <small className="field-error">{fieldErrors.title}</small> : null}</label>
                <label className="field"><span>Mô tả chi tiết *</span><textarea rows={6} maxLength={REPORT_VALIDATION.description.maxLength} value={draft.description} onChange={(e) => updateDraft('description', e.target.value)} placeholder="Hiện trạng, thời điểm, mức ảnh hưởng..." /><small>{draft.description.length}/{REPORT_VALIDATION.description.maxLength}</small>{fieldErrors.description ? <small className="field-error">{fieldErrors.description}</small> : null}</label>
                <fieldset className="field"><legend>Mức độ bạn quan sát</legend><div className="segmented-control">{(['low', 'medium', 'high'] as const).map((value) => <label key={value}><input type="radio" name="severity" checked={draft.reportedSeverity === value} onChange={() => updateDraft('reportedSeverity', value)} /><span>{value === 'low' ? 'Thấp' : value === 'medium' ? 'Trung bình' : 'Cao'}</span></label>)}</div><small>Admin sẽ xác nhận mức ưu tiên chính thức khi tiếp nhận.</small></fieldset>
              </div>
            </section>
          ) : null}

          {step === 3 ? (
            <section aria-labelledby="images-step-title">
              <div className="section-heading"><div><p className="eyebrow">Bước 3/5</p><h2 id="images-step-title">Thêm ảnh hiện trạng</h2></div><span className="info-chip">1–5 ảnh · tối đa 5 MB/ảnh</span></div>
              <label className="upload-dropzone">
                <input type="file" accept={REPORT_VALIDATION.image.acceptedMimeTypes.join(',')} multiple onChange={handleFiles} />
                <span aria-hidden="true">＋</span><strong>Chọn hoặc chụp ảnh</strong><small>JPG, PNG hoặc WebP. Tránh chụp người, biển số và thông tin cá nhân không cần thiết.</small>
              </label>
              {fieldErrors.images ? <p className="field-error">{fieldErrors.images}</p> : null}
              <div className="image-preview-grid">{files.map((file, index) => <article key={`${file.name}-${file.lastModified}`}><img src={URL.createObjectURL(file)} alt={`Ảnh hiện trạng ${index + 1}`} /><div><strong>Ảnh {index + 1}</strong><small>{(file.size / 1024 / 1024).toFixed(2)} MB</small><button type="button" onClick={() => setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))}>Xóa</button></div></article>)}</div>
            </section>
          ) : null}

          {step === 4 ? (
            <section aria-labelledby="duplicate-step-title">
              <div className="section-heading"><div><p className="eyebrow">Bước 4/5</p><h2 id="duplicate-step-title">Kiểm tra phản ánh gần</h2></div><span className="info-chip">Bán kính {REPORT_VALIDATION.nearbyDuplicateRadiusMeters} m</span></div>
              {isCheckingNearby ? <div className="loading-block">Đang tìm phản ánh cùng loại gần vị trí…</div> : null}
              {duplicateCheckUnavailable ? <div className="page-alert page-alert--warning">API nearby chưa sẵn sàng hoặc đang lỗi. Bạn vẫn có thể tiếp tục và hệ thống sẽ ghi cờ kiểm tra trùng chưa khả dụng.</div> : null}
              {!isCheckingNearby && nearby.length === 0 ? <div className="empty-panel"><strong>Chưa thấy phản ánh tương tự</strong><p>Bạn có thể tiếp tục tạo phản ánh mới.</p></div> : null}
              <div className="candidate-list">{nearby.map((candidate) => <article key={candidate.id}><div><span className="category-dot" style={{ background: candidate.category.color }} /><strong>{candidate.title}</strong><small>{candidate.code} · {candidate.distanceMeters ? `${Math.round(candidate.distanceMeters)} m` : 'gần vị trí đã chọn'} · {candidate.interestCount} người đồng quan điểm</small></div><Button type="button" variant="secondary" onClick={() => void chooseExisting(candidate)}>Đây là cùng vấn đề</Button></article>)}</div>
              <label className="field page-section-gap"><span>Lý do đây là vấn đề khác (khi có ứng viên gần)</span><textarea rows={3} value={draft.duplicateReason} onChange={(e) => updateDraft('duplicateReason', e.target.value)} placeholder="Nêu điểm khác nhau ngắn gọn" /></label>
            </section>
          ) : null}

          {step === 5 ? (
            <section aria-labelledby="confirm-step-title">
              <div className="section-heading"><div><p className="eyebrow">Bước 5/5</p><h2 id="confirm-step-title">Xác nhận trước khi gửi</h2></div></div>
              <dl className="review-grid"><div><dt>Vị trí</dt><dd>{draft.formattedAddress || `${draft.latitude.toFixed(6)}, ${draft.longitude.toFixed(6)}`}</dd></div><div><dt>Phường</dt><dd>{draft.wardName}</dd></div><div><dt>Danh mục</dt><dd>{categories.find((item) => item.id === draft.categoryId)?.name ?? '—'}</dd></div><div><dt>Mức quan sát</dt><dd>{draft.reportedSeverity}</dd></div><div className="review-grid__wide"><dt>Tiêu đề</dt><dd>{draft.title}</dd></div><div className="review-grid__wide"><dt>Mô tả</dt><dd>{draft.description}</dd></div><div><dt>Ảnh hiện trạng</dt><dd>{files.length} ảnh</dd></div><div><dt>Kiểm tra trùng</dt><dd>{duplicateCheckUnavailable ? 'Không khả dụng' : `${nearby.length} ứng viên`}</dd></div></dl>
              <div className="page-alert page-alert--info">Khi gửi, frontend dùng multipart/form-data và một idempotency key để tránh tạo bản ghi trùng do bấm lặp.</div>
            </section>
          ) : null}

          <footer className="wizard-actions">
            <Button type="button" variant="neutral" disabled={step === 1 || isSubmitting} onClick={() => setStep((current) => Math.max(1, current - 1) as StepId)}>Quay lại</Button>
            {step < 5 ? <Button type="button" onClick={() => void goNext()} isLoading={isCheckingNearby}>Tiếp tục</Button> : <Button type="submit" isLoading={isSubmitting}>Gửi phản ánh</Button>}
          </footer>
        </form>
      </section>
    </main>
  );
}
