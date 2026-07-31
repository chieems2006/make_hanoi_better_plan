import { Button } from '@/components/ui/Button';
export function ConfirmDialog({ onConfirm }: { onConfirm: () => void }) {
  return <div><p>Bạn có chắc chắn?</p><Button onClick={onConfirm}>Xác nhận</Button></div>;
}
