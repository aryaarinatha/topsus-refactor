import { useCallback, useEffect, useMemo, useState } from 'react';

import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import Table from '../components/common/Table';
import { mahasiswaApi } from '../api/mahasiswaApi';
import { dosenApi } from '../api/dosenApi';
import { useAuth } from '../hooks/useAuth';
import { isTataUsaha } from '../utils/role';

const EMPTY_FORM = {
  nim: '',
  nama: '',
  email: '',
  angkatan: new Date().getFullYear(),
  prodi: '',
  dosen_id: '',
};

export default function MahasiswaPage() {
  const { user } = useAuth();
  const canManage = isTataUsaha(user);

  const [items, setItems] = useState([]);
  const [dosenList, setDosenList] = useState([]);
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
      const res = await mahasiswaApi.list();
      setItems(res.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat data mahasiswa');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Hanya tata_usaha yang butuh daftar dosen di form
  useEffect(() => {
    if (!canManage) return;
    let active = true;
    dosenApi
      .list()
      .then((res) => {
        if (active) setDosenList(res.data || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [canManage]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter(
      (m) =>
        m.nama.toLowerCase().includes(term) ||
        m.nim.toLowerCase().includes(term) ||
        (m.email || '').toLowerCase().includes(term) ||
        (m.prodi || '').toLowerCase().includes(term)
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
      nim: row.nim || '',
      nama: row.nama || '',
      email: row.email || '',
      angkatan: row.angkatan || new Date().getFullYear(),
      prodi: row.prodi || '',
      dosen_id: row.dosen_id || '',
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
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFormErrors({});
    try {
      const payload = {
        ...form,
        angkatan: Number(form.angkatan),
        dosen_id: Number(form.dosen_id),
      };
      if (editing) {
        await mahasiswaApi.update(editing.id, payload);
      } else {
        await mahasiswaApi.create(payload);
      }
      setFormOpen(false);
      await fetchData();
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors) setFormErrors(data.errors);
      setFormError(data?.message || 'Gagal menyimpan data mahasiswa');
    } finally {
      setSubmitting(false);
    }
  };

  const onConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await mahasiswaApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      setDeleteError(err?.response?.data?.message || 'Gagal menghapus data mahasiswa');
    } finally {
      setDeleting(false);
    }
  };

  const columns = useMemo(() => {
    const base = [
      { key: 'nim', header: 'NIM', width: '140px' },
      {
        key: 'nama',
        header: 'Nama',
        render: (row) => <span className="font-medium text-ink-800">{row.nama}</span>,
      },
      { key: 'prodi', header: 'Program Studi' },
      { key: 'angkatan', header: 'Angkatan', width: '100px' },
      {
        key: 'dosen',
        header: 'Dosen Pembimbing Akademik',
        render: (row) => (
          <div>
            <div className="text-ink-800">{row.dosen_nama || '-'}</div>
            <div className="text-xs text-ink-500">NIDN: {row.dosen_nidn || '-'}</div>
          </div>
        ),
      },
      { key: 'email', header: 'Email' },
    ];
    if (canManage) {
      base.push({
        key: 'actions',
        header: 'Aksi',
        width: '160px',
        render: (row) => (
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => openEdit(row)} className="px-3 py-1.5">
              Edit
            </Button>
            <Button variant="danger" onClick={() => setDeleteTarget(row)} className="px-3 py-1.5">
              Hapus
            </Button>
          </div>
        ),
      });
    }
    return base;
  }, [canManage]);

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink-800">Data Mahasiswa</h2>
          <p className="text-sm text-ink-500">
            {canManage
              ? 'Kelola seluruh data mahasiswa beserta dosen pembimbing akademiknya.'
              : 'Daftar mahasiswa yang dapat Anda akses sesuai peran.'}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            placeholder="Cari nama / NIM / program studi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
          {canManage && (
            <Button onClick={openCreate}>
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path d="M10 3a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H4a1 1 0 1 1 0-2h5V4a1 1 0 0 1 1-1Z" />
              </svg>
              Tambah Mahasiswa
            </Button>
          )}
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
            search
              ? 'Tidak ada mahasiswa yang cocok dengan pencarian.'
              : 'Belum ada data mahasiswa.'
          }
        />
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editing ? 'Edit Mahasiswa' : 'Tambah Mahasiswa'}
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
            label="NIM"
            name="nim"
            placeholder="Contoh: 2305551001"
            value={form.nim}
            onChange={onChange}
            error={formErrors.nim}
            required
          />
          <Input
            label="Nama Lengkap"
            name="nama"
            placeholder="Contoh: Budi Santoso"
            value={form.nama}
            onChange={onChange}
            error={formErrors.nama}
            required
          />
          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="nama@student.kampus.ac.id"
            value={form.email}
            onChange={onChange}
            error={formErrors.email}
            required
          />
          <Input
            label="Angkatan"
            name="angkatan"
            type="number"
            min={2000}
            max={new Date().getFullYear() + 1}
            value={form.angkatan}
            onChange={onChange}
            error={formErrors.angkatan}
            required
          />
          <Input
            label="Program Studi"
            name="prodi"
            placeholder="Contoh: Teknologi Informasi"
            value={form.prodi}
            onChange={onChange}
            error={formErrors.prodi}
            required
            className="sm:col-span-2"
          />
          <Input
            as="select"
            label="Dosen Pembimbing Akademik"
            name="dosen_id"
            value={form.dosen_id}
            onChange={onChange}
            error={formErrors.dosen_id}
            required
            className="sm:col-span-2"
          >
            <option value="">-- Pilih dosen pembimbing akademik --</option>
            {dosenList.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nama} (NIDN: {d.nidn})
              </option>
            ))}
          </Input>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Konfirmasi Hapus Mahasiswa"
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
          Apakah Anda yakin ingin menghapus data mahasiswa{' '}
          <span className="font-semibold">{deleteTarget?.nama}</span> (NIM: {deleteTarget?.nim})?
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
