import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';
import { RoleRoute } from './RoleRoute';
import { RouteLoading } from './RouteLoading';

const HomePage = lazy(async () => {
  const module = await import('@/pages/Home/HomePage');
  return { default: module.HomePage };
});
const IntroPage = lazy(async () => {
  const module = await import('@/pages/Intro/IntroPage');
  return { default: module.IntroPage };
});
const LoginPage = lazy(async () => {
  const module = await import('@/pages/Login/LoginPage');
  return { default: module.LoginPage };
});
const RegisterPage = lazy(async () => {
  const module = await import('@/pages/Register/RegisterPage');
  return { default: module.RegisterPage };
});
const CreateReportPage = lazy(async () => {
  const module = await import('@/pages/CreateReport/CreateReportPage');
  return { default: module.CreateReportPage };
});
const ReportDetailPage = lazy(async () => {
  const module = await import('@/pages/ReportDetail/ReportDetailPage');
  return { default: module.ReportDetailPage };
});
const MyReportsPage = lazy(async () => {
  const module = await import('@/pages/MyReports/MyReportsPage');
  return { default: module.MyReportsPage };
});
const StaffTasksPage = lazy(async () => {
  const module = await import('@/pages/StaffTasks/StaffTasksPage');
  return { default: module.StaffTasksPage };
});
const DashboardPage = lazy(async () => {
  const module = await import('@/pages/Dashboard/DashboardPage');
  return { default: module.DashboardPage };
});
const AdminReportsPage = lazy(async () => {
  const module = await import('@/pages/AdminReports/AdminReportsPage');
  return { default: module.AdminReportsPage };
});
const NotFoundPage = lazy(async () => {
  const module = await import('@/pages/NotFound/NotFoundPage');
  return { default: module.NotFoundPage };
});

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Routes>
        {/* Bản đồ công khai là màn hình mặc định cho mọi vai trò. */}
        <Route path={ROUTES.HOME} element={<HomePage />} />
        <Route path={ROUTES.INTRO} element={<IntroPage />} />
        <Route path={ROUTES.REPORT_DETAIL} element={<ReportDetailPage />} />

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

          {/* Admin được phép hỗ trợ luồng cập nhật nhiệm vụ. */}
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
    </Suspense>
  );
}
