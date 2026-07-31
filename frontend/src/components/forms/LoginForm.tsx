import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
export function LoginForm() { return <form><Input type="email" placeholder="Email" /><Input type="password" placeholder="Mật khẩu" /><Button type="submit">Đăng nhập</Button></form>; }
