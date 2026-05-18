import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { LogoMark } from '../components/common/Logo';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate, redirectTo]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors) setFieldErrors(data.errors);
      setError(data?.message || 'Gagal masuk. Periksa kembali username dan password Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-parchment-100 via-parchment-50 to-parchment-200 lg:flex-row">
      <section className="hidden flex-1 items-center justify-center bg-sidebar px-12 py-12 text-parchment-100 lg:flex">
        <div className="max-w-md">
          <div className="mb-8 flex items-center gap-4">
            <LogoMark className="h-16 w-16" />
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-brand-400">Sistem Akademik</div>
              <div className="mt-1 text-2xl font-semibold leading-tight text-white">
                Kartu Rencana Studi
              </div>
            </div>
          </div>
          <h2 className="text-3xl font-semibold leading-tight text-white">
            Kelola Data Akademik dalam Satu Sistem Terstruktur
          </h2>
          <p className="mt-4 text-parchment-200/80">
            Aplikasi ini dirancang untuk memudahkan pengelolaan data dosen, mahasiswa, dan pengguna melalui sistem berbasis peran yang sederhana, terstruktur, dan mudah digunakan.
          </p>
        </div>
      </section>

      <section className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="card w-full max-w-md p-8">
          <div className="mb-6 text-center lg:hidden">
            <LogoMark className="mx-auto mb-3 h-16 w-16" />
            <div className="text-xs uppercase tracking-[0.25em] text-brand-600">Sistem Akademik</div>
            <div className="mt-1 text-sm text-ink-500">Kartu Rencana Studi</div>
          </div>

          <h1 className="mb-1 text-2xl font-semibold text-ink-800">Masuk ke Sistem</h1>
          <p className="mb-6 text-sm text-ink-500">
            Masukkan kredensial akun Anda untuk mengakses sistem.
          </p>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <Input
              label="Username"
              name="username"
              placeholder="Masukkan username"
              autoComplete="username"
              value={form.username}
              onChange={onChange}
              error={fieldErrors.username}
              required
            />
            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="Masukkan password"
              autoComplete="current-password"
              value={form.password}
              onChange={onChange}
              error={fieldErrors.password}
              required
            />

            <Button type="submit" className="w-full" loading={submitting}>
              Masuk
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
