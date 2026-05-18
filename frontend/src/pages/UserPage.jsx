import { useCallback, useEffect, useMemo, useState } from 'react';

import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import Table from '../components/common/Table';
import { userApi } from '../api/userApi';
import { dosenApi } from '../api/dosenApi';
import { mahasiswaApi } from '../api/mahasiswaApi';
import { useAuth } from '../hooks/useAuth';
import { ROLES, ROLE_LABEL, roleBadgeClass } from '../utils/role';

const EMPTY_FORM = {
  username: '',
  password: '',
  role: 'tata_usaha',
  dosen_id: '',
  mahasiswa_id: '',
};

export default function UserPage() {
  const { user: currentUser } = useAuth();

  const [items, setItems] = useState([]);
  const [dosenList, setDosenList] = useState([]);
  const [mahasiswaList, setMahasiswaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await userApi.list();
      setItems(res.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat data pengguna');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    let active = true;
    Promise.all([dosenApi.list().catch(() => ({ data: [] })), mahasiswaApi.list().catch(() => ({ data: [] }))]).then(
      ([d, m]) => {
        if (!active) return;
        setDosenList(d.data || []);
        setMahasiswaList(m.data || []);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter(
      (u) =>
        u.username.toLowerCase().includes(term) ||
        (u.dosen_nama || '').toLowerCase().includes(term) ||
        (u.mahasiswa_nama || '').toLowerCase().includes(term) ||
        (u.role || '').toLowerCase().includes(term)
    );
  }, [items, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      username: row.username || '',
      password: '',
      role: row.role,
      dosen_id: row.dosen_id || '',
      mahasiswa_id: row.mahasiswa_id || '',
    });
    setFormErrors({});
    setFormError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (submitting) return;
    setFormOpen(false);
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'role') {
        if (value !== ROLES.DOSEN) next.dosen_id = '';
        if (value !== ROLES.MAHASISWA) next.mahasiswa_id = '';
      }
      return next;
    });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFormErrors({});
    try {
      const payload = {
        username: form.username,
        role: form.role,
        dosen_id: form.role === ROLES.DOSEN ? Number(form.dosen_id) : null,
        mahasiswa_id: form.role === ROLES.MAHASISWA ? Number(form.mahasiswa_id) : null,
      };
      if (form.password) payload.password = form.password;

      if (editing) {
        // Pada update, jangan kirim password kosong
        const updatePayload = { ...payload };
        if (!updatePayload.password) delete updatePayload.password;
        await userApi.update(editing.id, updatePayload);
      } else {
        if (!form.password) {
          setFormErrors({ password: 'Password wajib diisi saat membuat pengguna baru' });
          setSubmitting(false);
          return;
        }
        await userApi.create({ ...payload, password: form.password });
      }
      setFormOpen(false);
      await fetchData();
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors) setFormErrors(data.errors);
      setFormError(data?.message || 'Gagal menyimpan data pengguna');
    } finally {
      setSubmitting(false);
    }
  };

  const onConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await userApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      setDeleteError(err?.response?.data?.message || 'Gagal menghapus data pengguna');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'username',
      header: 'Username',
      render: (row) => (
        <span className="font-medium text-ink-800">
          {row.username}
          {row.id === currentUser?.id && (
            <span className="ml-2 text-xs text-ink-400">(Anda)</span>
          )}
        </span>
      ),
    },
    {
      key: 'role',
      header: 'Peran',
      width: '140px',
      render: (row) => (
        <span className={`badge ${roleBadgeClass(row.role)}`}>{ROLE_LABEL[row.role]}</span>
      ),
    },
    {
      key: 'referensi',
      header: 'Terhubung dengan',
      render: (row) => {
        if (row.role === ROLES.DOSEN) {
          return (
            <div>
              <div className="text-ink-800">{row.dosen_nama || '-'}</div>
              <div className="text-xs text-ink-500">ID Dosen: {row.dosen_id || '-'}</div>
            </div>
          );
        }
        if (row.role === ROLES.MAHASISWA) {
          return (
            <div>
              <div className="text-ink-800">{row.mahasiswa_nama || '-'}</div>
              <div className="text-xs text-ink-500">ID Mahasiswa: {row.mahasiswa_id || '-'}</div>
            </div>
          );
        }
        return <span className="text-ink-400">—</span>;
      },
    },
    {
      key: 'actions',
      header: 'Aksi',
      width: '160px',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => openEdit(row)} className="px-3 py-1.5">
            Edit
          </Button>
          <Button
            variant="danger"
            onClick={() => setDeleteTarget(row)}
            className="px-3 py-1.5"
            disabled={row.id === currentUser?.id}
            title={row.id === currentUser?.id ? 'Tidak dapat menghapus akun sendiri' : ''}
          >
            Hapus
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink-800">Data Pengguna</h2>
          <p className="text-sm text-ink-500">Kelola akun pengguna sistem beserta perannya.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            placeholder="Cari username / nama..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
          <Button onClick={openCreate}>
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
              <path d="M10 3a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H4a1 1 0 1 1 0-2h5V4a1 1 0 0 1 1-1Z" />
            </svg>
            Tambah Pengguna
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card flex items-center justify-center p-10 text-ink-500">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-r-transparent" />
          <span className="ml-3">Memuat data...</span>
        </div>
      ) : (
        <Table
          columns={columns}
          data={filtered}
          emptyMessage={
            search ? 'Tidak ada pengguna yang cocok dengan pencarian.' : 'Belum ada data pengguna.'
          }
        />
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editing ? 'Edit Pengguna' : 'Tambah Pengguna'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={closeForm} disabled={submitting}>
              Batal
            </Button>
            <Button onClick={onSubmit} loading={submitting}>
              {editing ? 'Simpan Perubahan' : 'Simpan'}
            </Button>
          </>
        }
      >
        <form onSubmit={onSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2" noValidate>
          {formError && (
            <div className="sm:col-span-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </div>
          )}
          <Input
            label="Username"
            name="username"
            placeholder="Gunakan huruf dan angka"
            value={form.username}
            onChange={onChange}
            error={formErrors.username}
            required
          />
          <Input
            as="select"
            label="Peran"
            name="role"
            value={form.role}
            onChange={onChange}
            error={formErrors.role}
            required
          >
            <option value={ROLES.TATA_USAHA}>Tata Usaha</option>
            <option value={ROLES.DOSEN}>Dosen</option>
            <option value={ROLES.MAHASISWA}>Mahasiswa</option>
          </Input>
          <Input
            label={editing ? 'Password (kosongkan jika tidak diubah)' : 'Password'}
            name="password"
            type="password"
            placeholder="Minimal 6 karakter"
            value={form.password}
            onChange={onChange}
            error={formErrors.password}
            className="sm:col-span-2"
          />

          {form.role === ROLES.DOSEN && (
            <Input
              as="select"
              label="Dosen Terkait"
              name="dosen_id"
              value={form.dosen_id}
              onChange={onChange}
              error={formErrors.dosen_id}
              required
              className="sm:col-span-2"
            >
              <option value="">-- Pilih dosen --</option>
              {dosenList.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama} (NIDN: {d.nidn})
                </option>
              ))}
            </Input>
          )}

          {form.role === ROLES.MAHASISWA && (
            <Input
              as="select"
              label="Mahasiswa Terkait"
              name="mahasiswa_id"
              value={form.mahasiswa_id}
              onChange={onChange}
              error={formErrors.mahasiswa_id}
              required
              className="sm:col-span-2"
            >
              <option value="">-- Pilih mahasiswa --</option>
              {mahasiswaList.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nama} (NIM: {m.nim})
                </option>
              ))}
            </Input>
          )}
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Konfirmasi Hapus Pengguna"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Batal
            </Button>
            <Button variant="danger" onClick={onConfirmDelete} loading={deleting}>
              Ya, Hapus
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-700">
          Apakah Anda yakin ingin menghapus pengguna{' '}
          <span className="font-semibold">{deleteTarget?.username}</span>?
          Tindakan ini tidak dapat dibatalkan.
        </p>
        {deleteError && (
          <p className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {deleteError}
          </p>
        )}
      </Modal>
    </div>
  );
}
