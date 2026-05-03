import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { NotebookPage } from './pages/NotebookPage';
import { WeeklyEmailPage } from './pages/WeeklyEmailPage';

function Layout() {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-hidden">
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
          <Route index element={<Navigate to="/sparkles" replace />} />
          <Route path="/sparkles" element={<NotebookPage />} />
          <Route path="/weekly-email" element={<WeeklyEmailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
