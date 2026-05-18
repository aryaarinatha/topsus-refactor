export const ROLES = {
  TATA_USAHA: 'tata_usaha',
  DOSEN: 'dosen',
  MAHASISWA: 'mahasiswa',
};

export const ROLE_LABEL = {
  tata_usaha: 'Tata Usaha',
  dosen: 'Dosen',
  mahasiswa: 'Mahasiswa',
};

export const roleBadgeClass = (role) => {
  switch (role) {
    case ROLES.TATA_USAHA:
      return 'bg-parchment-200 text-ink-800';
    case ROLES.DOSEN:
      return 'bg-success-50 text-success-700';
    case ROLES.MAHASISWA:
      return 'bg-brand-100 text-brand-700';
    default:
      return 'bg-parchment-100 text-ink-700';
  }
};

export const isTataUsaha = (user) => user?.role === ROLES.TATA_USAHA;
export const isDosen = (user) => user?.role === ROLES.DOSEN;
export const isMahasiswa = (user) => user?.role === ROLES.MAHASISWA;
