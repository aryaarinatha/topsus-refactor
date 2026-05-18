import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { dosenApi } from '../api/dosenApi';
import { mahasiswaApi } from '../api/mahasiswaApi';
import { userApi } from '../api/userApi';
import { useAuth } from '../hooks/useAuth';
import { ROLES, ROLE_LABEL, roleBadgeClass } from '../utils/role';

function StatCard({ label, value, hint, color = 'bg-parchment-100 text-ink-500' }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${color}`}>
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-6 w-6">
          <path d="M3 5h14v2H3V5Zm0 4h14v2H3V9Zm0 4h10v2H3v-2Z" />
        </svg>
      </div>
      <div>
        <div className="text-xs uppercase tracking-wide text-ink-500">{label}</div>
        <div className="text-2xl font-semibold text-ink-800">{value}</div>
        {hint && <div className="text-xs text-ink-500">{hint}</div>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isTataUsaha = user?.role === ROLES.TATA_USAHA;
  const [dosen, setDosen] = useState([]);
  const [mahasiswa, setMahasiswa] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const dosenRes = await dosenApi.list().catch(() => ({ data: [] }));
        const mhsRes = await mahasiswaApi.list().catch(() => ({ data: [] }));
        let userRes = { data: [] };
        if (isTataUsaha) {
          userRes = await userApi.list().catch(() => ({ data: [] }));
        }
        if (!active) return;
        setDosen(dosenRes.data || []);
        setMahasiswa(mhsRes.data || []);
        setUsers(userRes.data || []);
      } catch (err) {
        if (!active) return;
        setError(err?.response?.data?.message || 'Gagal memuat data dashboard');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isTataUsaha]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 11) return 'Selamat pagi';
    if (hour < 15) return 'Selamat siang';
    if (hour < 18) return 'Selamat sore';
    return 'Selamat malam';
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-ink-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-r-transparent" />
        <span className="ml-3">Memuat dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm text-ink-500">{greeting},</div>
          <h2 className="text-xl font-semibold text-ink-800">
            {user?.nama || user?.username}
            <span className={`badge ml-3 align-middle ${roleBadgeClass(user?.role)}`}>
              {ROLE_LABEL[user?.role]}
            </span>
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            {isTataUsaha &&
              'Anda dapat mengelola seluruh data dosen, mahasiswa, dan pengguna pada sistem.'}
            {user?.role === ROLES.DOSEN &&
              'Anda dapat melihat data diri Anda sebagai dosen beserta mahasiswa bimbingan akademik Anda.'}
            {user?.role === ROLES.MAHASISWA &&
              'Anda dapat melihat data diri Anda sebagai mahasiswa beserta dosen pembimbing akademik Anda.'}
          </p>
        </div>
        <div className="rounded-lg border border-parchment-200 bg-parchment-100 px-4 py-3 text-sm text-ink-700">
          {new Date().toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
          isTataUsaha ? 'lg:grid-cols-3' : ''
        }`}
      >
        <StatCard
          label={isTataUsaha ? 'Total Dosen' : 'Data Dosen Terlihat'}
          value={dosen.length}
          hint={isTataUsaha ? 'Seluruh dosen' : 'Sesuai akses Anda'}
          color="bg-success-50 text-success-700"
        />
        <StatCard
          label={isTataUsaha ? 'Total Mahasiswa' : 'Data Mahasiswa Terlihat'}
          value={mahasiswa.length}
          hint={isTataUsaha ? 'Seluruh mahasiswa' : 'Sesuai akses Anda'}
          color="bg-brand-100 text-brand-700"
        />
        {isTataUsaha && (
          <StatCard
            label="Total Pengguna"
            value={users.length}
            hint="Akun pengguna sistem"
            color="bg-parchment-200 text-ink-600"
          />
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink-800">Dosen Terbaru</h3>
            <Link to="/dosen" className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline">
              Lihat semua &rarr;
            </Link>
          </div>
          <ul className="divide-y divide-parchment-200 text-sm">
            {dosen.slice(0, 5).map((d) => (
              <li key={d.id} className="flex items-center justify-between py-2">
                <div>
                  <div className="font-medium text-ink-800">{d.nama}</div>
                  <div className="text-xs text-ink-500">NIDN: {d.nidn}</div>
                </div>
                <div className="text-xs text-ink-500">{d.email}</div>
              </li>
            ))}
            {dosen.length === 0 && (
              <li className="py-4 text-center text-sm text-ink-500">Belum ada data dosen.</li>
            )}
          </ul>
        </div>

        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink-800">Mahasiswa Terbaru</h3>
            <Link to="/mahasiswa" className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline">
              Lihat semua &rarr;
            </Link>
          </div>
          <ul className="divide-y divide-parchment-200 text-sm">
            {mahasiswa.slice(0, 5).map((m) => (
              <li key={m.id} className="flex items-center justify-between py-2">
                <div>
                  <div className="font-medium text-ink-800">{m.nama}</div>
                  <div className="text-xs text-ink-500">
                    NIM: {m.nim} &middot; Angkatan {m.angkatan}
                  </div>
                </div>
                <div className="text-right text-xs text-ink-500">
                  <div>{m.prodi}</div>
                  <div>Pembimbing: {m.dosen_nama || '-'}</div>
                </div>
              </li>
            ))}
            {mahasiswa.length === 0 && (
              <li className="py-4 text-center text-sm text-ink-500">Belum ada data mahasiswa.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
