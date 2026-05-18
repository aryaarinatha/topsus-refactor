import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-parchment-100 px-6 py-12">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-8 w-8">
            <path d="M10 2a4 4 0 0 0-4 4v3H5a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1h-1V6a4 4 0 0 0-4-4Zm-2 7V6a2 2 0 1 1 4 0v3H8Z" />
          </svg>
        </div>
        <div className="text-6xl font-bold text-ink-800">403</div>
        <h1 className="mt-2 text-xl font-semibold text-ink-800">Akses Tidak Diizinkan</h1>
        <p className="mt-2 text-sm text-ink-500">
          Anda tidak memiliki izin untuk mengakses halaman ini. Silakan hubungi
          Tata Usaha apabila terdapat kekeliruan.
        </p>
        <Link to="/dashboard" className="btn btn-primary mt-6 inline-flex">
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
