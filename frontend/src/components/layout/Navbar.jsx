import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABEL, roleBadgeClass } from '../../utils/role';

export default function Navbar({ title, subtitle, onToggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-parchment-200 bg-parchment-50 px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="rounded-md p-2 text-ink-500 hover:bg-parchment-100 lg:hidden"
          aria-label="Buka navigasi"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
            <path d="M3 5h14a1 1 0 1 1 0 2H3a1 1 0 1 1 0-2Zm0 4h14a1 1 0 1 1 0 2H3a1 1 0 1 1 0-2Zm0 4h14a1 1 0 1 1 0 2H3a1 1 0 1 1 0-2Z" />
          </svg>
        </button>
        <div>
          <h1 className="text-lg font-semibold text-ink-800">{title}</h1>
          {subtitle && <p className="text-xs text-ink-500">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <div className="text-sm font-medium text-ink-800">{user?.nama || user?.username || '-'}</div>
          <span className={`badge ${roleBadgeClass(user?.role)}`}>
            {ROLE_LABEL[user?.role] || '-'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-secondary"
          title="Keluar dari sistem"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
            <path d="M13 3a1 1 0 0 1 1 1v3a1 1 0 1 1-2 0V5H5v10h7v-2a1 1 0 1 1 2 0v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h9Zm3.293 5.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-2 2a1 1 0 0 1-1.414-1.414L16.586 11H10a1 1 0 1 1 0-2h6.586l-.293-.293a1 1 0 0 1 0-1.414Z" />
          </svg>
          Keluar
        </button>
      </div>
    </header>
  );
}
