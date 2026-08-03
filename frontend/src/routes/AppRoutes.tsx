import { Route, Routes } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { HomePage } from '@/pages/Home/HomePage';
import { LoginPage } from '@/pages/Login/LoginPage';
import { RegisterPage } from '@/pages/Register/RegisterPage';
import { CreateReportPage } from '@/pages/CreateReport/CreateReportPage';
import { MyReportsPage } from '@/pages/MyReports/MyReportsPage';
import { StaffTasksPage } from '@/pages/StaffTasks/StaffTasksPage';
import { DashboardPage } from '@/pages/Dashboard/DashboardPage';
import { AdminReportsPage } from '@/pages/AdminReports/AdminReportsPage';
import { NotFoundPage } from '@/pages/NotFound/NotFoundPage';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';
import { RoleRoute } from './RoleRoute';

export function AppRoutes() {
  return (
    <Routes>
      {/* Bản đồ công khai là màn hình mặc định cho mọi vai trò. */}
      <Route path={ROUTES.HOME} element={<HomePage />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        {/* Citizen tạo report; Admin có thể tạo hỗ trợ theo ma trận quyền SRS. */}
        <Route element={<RoleRoute roles={['CITIZEN', 'ADMIN']} />}>
          <Route path={ROUTES.CREATE_REPORT} element={<CreateReportPage />} />
        </Route>

        <Route element={<RoleRoute roles={['CITIZEN']} />}>
          <Route path={ROUTES.MY_REPORTS} element={<MyReportsPage />} />
        </Route>

        {/* Staff & Admin cập nhật nhiệm vụ */}
        <Route element={<RoleRoute roles={['STAFF', 'ADMIN']} />}>
          <Route path={ROUTES.STAFF_TASKS} element={<StaffTasksPage />} />
        </Route>

        <Route element={<RoleRoute roles={['ADMIN']} />}>
          <Route path={ROUTES.ADMIN_DASHBOARD} element={<DashboardPage />} />
          <Route path={ROUTES.ADMIN_REPORTS} element={<AdminReportsPage />} />
        </Route>
      </Route>

      <Route path={ROUTES.NOT_FOUND} element={<NotFoundPage />} />
    </Routes>
  );
}
