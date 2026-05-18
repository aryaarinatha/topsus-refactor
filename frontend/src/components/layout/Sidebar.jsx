import { NavLink } from 'react-router-dom';

import { LogoMark } from '../common/Logo';
import { useAuth } from '../../hooks/useAuth';
import { ROLES, ROLE_LABEL, roleBadgeClass } from '../../utils/role';

const MENU = [
  {
    to: '/dashboard',
    label: 'Beranda',
    roles: [ROLES.TATA_USAHA, ROLES.DOSEN, ROLES.MAHASISWA],
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M3 4a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4Zm0 11a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-1Zm9-11a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V4Zm0 6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-6Z" />
      </svg>
    ),
  },
  {
    to: '/dosen',
    label: 'Dosen',
    roles: [ROLES.TATA_USAHA, ROLES.DOSEN, ROLES.MAHASISWA],
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M10 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-7 16a7 7 0 0 1 14 0 1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
      </svg>
    ),
  },
  {
    to: '/mahasiswa',
    label: 'Mahasiswa',
    roles: [ROLES.TATA_USAHA, ROLES.DOSEN, ROLES.MAHASISWA],
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M9 2a1 1 0 0 1 .553.167l7 4.5a1 1 0 0 1 0 1.666l-7 4.5a1 1 0 0 1-1.106 0L4 10.236V13a1 1 0 1 1-2 0V8.667A1 1 0 0 1 2.447 7.83l7-4.5A1 1 0 0 1 9 2Zm0 11.583 4.553 2.927a1 1 0 0 0 1.106 0L18 14.736V11.5a1 1 0 1 0-2 0v1.736l-3 1.929-3-1.929V11.5a1 1 0 1 0-2 0v2.083Z" />
      </svg>
    ),
  },
  {
    to: '/user',
    label: 'Pengguna',
    roles: [ROLES.TATA_USAHA],
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M10 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-7 8a7 7 0 0 1 14 0v1H3v-1Z" />
      </svg>
    ),
  },
];

export default function Sidebar({ onNavigate, collapsed = false, onToggleCollapse }) {
  const { user } = useAuth();
  const items = MENU.filter((item) => item.roles.includes(user?.role));
  const displayName = user?.nama || user?.username || '-';
  const initial = (displayName || '?').charAt(0).toUpperCase();

  return (
    <aside className="flex h-full w-full flex-col bg-sidebar text-parchment-100">
      <div className={`border-b border-sidebar-active ${collapsed ? 'px-3 py-4' : 'px-5 py-5'}`}>
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <button
            type="button"
            onClick={onToggleCollapse}
            disabled={!onToggleCollapse}
            className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-all hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-brand-300 disabled:cursor-default disabled:hover:opacity-100"
            title={onToggleCollapse ? (collapsed ? 'Buka sidebar' : 'Tutup sidebar') : undefined}
            aria-label={collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
          >
            <LogoMark className="h-10 w-10" />
          </button>
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold leading-tight">Sistem KRS</div>
              <div className="truncate text-xs text-parchment-200/70">Sistem Informasi Akademik</div>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {!collapsed && (
          <div className="px-2 pb-2 text-xs uppercase tracking-wide text-parchment-200/60">Menu Utama</div>
        )}
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    collapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-sidebar-active text-white border-l-2 border-brand-400 pl-[10px]'
                      : 'text-parchment-200/80 hover:bg-sidebar-active hover:text-white'
                  }`
                }
              >
                <span className="text-brand-400">{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className={`border-t border-sidebar-active text-xs ${collapsed ? 'p-3' : 'p-4'}`}>
        {collapsed ? (
          <div
            className="flex justify-center"
            title={`${displayName} (${ROLE_LABEL[user?.role] || '-'})`}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-active text-sm font-semibold text-brand-400 ring-1 ring-brand-400/40">
              {initial}
            </div>
          </div>
        ) : (
          <>
            <div className="mb-1 text-parchment-200/60">Masuk sebagai</div>
            <div className="truncate font-medium text-white">{displayName}</div>
            <span className={`badge mt-2 ${roleBadgeClass(user?.role)}`}>
              {ROLE_LABEL[user?.role] || '-'}
            </span>
          </>
        )}
      </div>
    </aside>
  );
}
