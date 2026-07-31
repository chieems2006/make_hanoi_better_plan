import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
export function ReportForm() { return <form><Input placeholder="Tiêu đề phản ánh" /><textarea placeholder="Mô tả" /><Button type="submit">Tiếp tục</Button></form>; }
