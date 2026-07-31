import { Outlet } from 'react-router-dom';
export function StaffLayout() { return <div className="dashboard-layout"><aside>Nhiệm vụ</aside><main><Outlet /></main></div>; }
