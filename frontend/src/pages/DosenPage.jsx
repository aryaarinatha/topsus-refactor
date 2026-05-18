import { useCallback, useEffect, useMemo, useState } from 'react';

import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import Table from '../components/common/Table';
import { dosenApi } from '../api/dosenApi';
import { useAuth } from '../hooks/useAuth';
import { isTataUsaha } from '../utils/role';

const EMPTY_FORM = { nidn: '', nama: '', email: '', no_hp: '' };

export default function DosenPage() {
  const { user } = useAuth();
  const canManage = isTataUsaha(user);

  const [items, setItems] = useState([]);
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
      const res = await dosenApi.list();
      setItems(res.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat data dosen');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter(
      (d) =>
        d.nama.toLowerCase().includes(term) ||
        d.nidn.toLowerCase().includes(term) ||
        (d.email || '').toLowerCase().includes(term)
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
      nidn: row.nidn || '',
      nama: row.nama || '',
      email: row.email || '',
      no_hp: row.no_hp || '',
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
      const payload = { ...form };
      if (!payload.no_hp) delete payload.no_hp;
      if (editing) {
        await dosenApi.update(editing.id, payload);
      } else {
        await dosenApi.create(payload);
      }
      setFormOpen(false);
      await fetchData();
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors) setFormErrors(data.errors);
      setFormError(data?.message || 'Gagal menyimpan data dosen');
    } finally {
      setSubmitting(false);
    }
  };

  const onConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await dosenApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      setDeleteError(err?.response?.data?.message || 'Gagal menghapus data dosen');
    } finally {
      setDeleting(false);
    }
  };

  const columns = useMemo(() => {
    const base = [
      { key: 'nidn', header: 'NIDN', width: '140px' },
      {
        key: 'nama',
        header: 'Nama Dosen',
        render: (row) => <span className="font-medium text-ink-800">{row.nama}</span>,
      },
      { key: 'email', header: 'Email' },
      { key: 'no_hp', header: 'Nomor Telepon', render: (row) => row.no_hp || '-' },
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
          <h2 className="text-lg font-semibold text-ink-800">Data Dosen</h2>
          <p className="text-sm text-ink-500">
            {canManage
              ? 'Kelola seluruh data dosen pada sistem.'
              : 'Daftar dosen yang dapat Anda akses sesuai peran.'}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            placeholder="Cari nama / NIDN / email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
          {canManage && (
            <Button onClick={openCreate}>
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path d="M10 3a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H4a1 1 0 1 1 0-2h5V4a1 1 0 0 1 1-1Z" />
              </svg>
              Tambah Dosen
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
              ? 'Tidak ada dosen yang cocok dengan pencarian.'
              : 'Belum ada data dosen.'
          }
        />
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editing ? 'Edit Dosen' : 'Tambah Dosen'}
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
        <form onSubmit={onSubmit} className="space-y-3" noValidate>
          {formError && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </div>
          )}
          <Input
            label="NIDN"
            name="nidn"
            placeholder="Contoh: 0801019001"
            value={form.nidn}
            onChange={onChange}
            error={formErrors.nidn}
            required
          />
          <Input
            label="Nama Lengkap"
            name="nama"
            placeholder="Contoh: Dr. Andi Pratama"
            value={form.nama}
            onChange={onChange}
            error={formErrors.nama}
            required
          />
          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="nama@kampus.ac.id"
            value={form.email}
            onChange={onChange}
            error={formErrors.email}
            required
          />
          <Input
            label="Nomor Telepon"
            name="no_hp"
            placeholder="Opsional"
            value={form.no_hp}
            onChange={onChange}
            error={formErrors.no_hp}
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Konfirmasi Hapus Dosen"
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
          Apakah Anda yakin ingin menghapus data dosen{' '}
          <span className="font-semibold">{deleteTarget?.nama}</span>?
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
