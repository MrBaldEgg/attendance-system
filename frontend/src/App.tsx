import { BrowserRouter, Routes, Route, Link, Outlet, Navigate } from 'react-router-dom';
import { GroupsPage, GroupPage, AttendancePage, ReportsPage } from './pages';

function Layout() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex">
      <aside className="w-56 bg-slate-800 p-4 flex flex-col gap-1">
        <div className="text-lg font-bold mb-4">Посещаемость</div>
        <Link to="/groups" className="px-3 py-2 rounded hover:bg-slate-700">Группы</Link>
        <Link to="/attendance" className="px-3 py-2 rounded hover:bg-slate-700">Отметка</Link>
        <Link to="/reports" className="px-3 py-2 rounded hover:bg-slate-700">Отчёты</Link>
      </aside>
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/groups" />} />
          <Route path="/groups" element={<GroupsPage />} />
          <Route path="/groups/:id" element={<GroupPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}