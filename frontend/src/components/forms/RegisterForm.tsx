import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
export function RegisterForm() { return <form><Input placeholder="Họ tên" /><Input type="email" placeholder="Email" /><Input type="password" placeholder="Mật khẩu" /><Button type="submit">Đăng ký</Button></form>; }
