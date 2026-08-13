import { AppRoutes } from '@/routes/AppRoutes';
import { ToastProvider } from '@/components/ui/Toast';

export default function App() {
  return (
    <ToastProvider>
      <AppRoutes />
    </ToastProvider>
  );
}

