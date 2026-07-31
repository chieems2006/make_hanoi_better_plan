import { Outlet } from 'react-router-dom';
export function AdminLayout() { return <div className="dashboard-layout"><aside>Quản trị</aside><main><Outlet /></main></div>; }
