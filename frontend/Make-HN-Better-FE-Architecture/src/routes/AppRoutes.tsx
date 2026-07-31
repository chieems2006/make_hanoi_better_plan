import { Route, Routes } from 'react-router-dom';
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
import { RoleRoute } from './RoleRoute';

export function AppRoutes() {
  return <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/reports/new" element={<CreateReportPage />} />
      <Route path="/my-reports" element={<MyReportsPage />} />
      <Route element={<RoleRoute roles={['STAFF', 'ADMIN']} />}>
        <Route path="/staff/tasks" element={<StaffTasksPage />} />
      </Route>
      <Route element={<RoleRoute roles={['ADMIN']} />}>
        <Route path="/admin/dashboard" element={<DashboardPage />} />
        <Route path="/admin/reports" element={<AdminReportsPage />} />
      </Route>
    </Route>
    <Route path="*" element={<NotFoundPage />} />
  </Routes>;
}
