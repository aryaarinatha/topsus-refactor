import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import Sidebar from './Sidebar';
import Navbar from './Navbar';

const PAGE_META = {
  '/dashboard': { title: 'Beranda', subtitle: 'Ringkasan data sistem' },
  '/dosen': { title: 'Manajemen Dosen', subtitle: 'Kelola data dosen pada sistem' },
  '/mahasiswa': { title: 'Manajemen Mahasiswa', subtitle: 'Kelola data mahasiswa pada sistem' },
  '/user': { title: 'Manajemen Pengguna', subtitle: 'Kelola akun pengguna sistem' },
};

const SIDEBAR_STORAGE_KEY = 'sidebar:collapsed';

export default function MainLayout() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0');
    } catch {
      // ignore
    }
  }, [collapsed]);

  const meta = PAGE_META[location.pathname] || {
    title: 'Sistem KRS',
    subtitle: 'Sistem Informasi Akademik',
  };

  const desktopWidth = collapsed ? 'w-20' : 'w-64';

  return (
    <div className="flex min-h-screen bg-parchment-100">
      {/* Sidebar desktop */}
      <div className={`hidden shrink-0 transition-all duration-200 lg:block ${desktopWidth}`}>
        <div className={`fixed inset-y-0 left-0 transition-all duration-200 ${desktopWidth}`}>
          <Sidebar
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
          />
        </div>
      </div>

      {/* Sidebar mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-ink-900/60"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-64">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          title={meta.title}
          subtitle={meta.subtitle}
          onToggleSidebar={() => setOpen((prev) => !prev)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
        <footer className="border-t border-parchment-200 bg-parchment-50 px-4 py-3 text-center text-xs text-ink-500 sm:px-6">
          &copy; {new Date().getFullYear()} Sistem KRS &middot; Universitas Udayana
        </footer>
      </div>
    </div>
  );
}
