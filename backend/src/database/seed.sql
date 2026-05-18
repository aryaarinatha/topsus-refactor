-- =====================================================================
-- Seed data Sistem KRS
-- =====================================================================
-- Default password untuk semua user seed:  password123
-- Hash bcrypt (cost 10): $2a$10$zdTnsINg7az05HUCIQxO2OXGl9ONSOQMmAYbVjs2uXLxrXuAnJCx6
-- =====================================================================

-- Bersihkan data lama (urutan dibalik karena foreign key)
DELETE FROM `user`;
DELETE FROM `mahasiswa`;
DELETE FROM `dosen`;
ALTER TABLE `user` AUTO_INCREMENT = 1;
ALTER TABLE `mahasiswa` AUTO_INCREMENT = 1;
ALTER TABLE `dosen` AUTO_INCREMENT = 1;

-- ---------------------------------------------------------------------
-- Dosen (2 data)
-- ---------------------------------------------------------------------
INSERT INTO `dosen` (`id`, `nidn`, `nama`, `email`, `no_hp`) VALUES
  (1, '0801019001', 'Dr. Andi Pratama, S.Kom., M.Kom.', 'andi.pratama@kampus.ac.id', '081234567001'),
  (2, '0815038502', 'Dr. Sari Wijaya, S.T., M.T.',      'sari.wijaya@kampus.ac.id',  '081234567002');

-- ---------------------------------------------------------------------
-- Mahasiswa (4 data)
-- 2 mahasiswa diampu oleh dosen id=1, 2 mahasiswa diampu oleh dosen id=2
-- ---------------------------------------------------------------------
INSERT INTO `mahasiswa` (`id`, `nim`, `nama`, `email`, `angkatan`, `prodi`, `dosen_id`) VALUES
  (1, '2305551001', 'Budi Santoso',  'budi.santoso@student.kampus.ac.id',  2023, 'Teknologi Informasi', 1),
  (2, '2305551002', 'Citra Lestari', 'citra.lestari@student.kampus.ac.id', 2023, 'Teknologi Informasi', 1),
  (3, '2305551003', 'Dewi Anggraini','dewi.anggraini@student.kampus.ac.id',2023, 'Teknik Informatika',  2),
  (4, '2305551004', 'Eko Prasetyo',  'eko.prasetyo@student.kampus.ac.id',  2023, 'Teknik Informatika',  2);

-- ---------------------------------------------------------------------
-- User (3 akun): tata_usaha, dosen, mahasiswa
-- Password default: password123
-- ---------------------------------------------------------------------
INSERT INTO `user` (`username`, `password`, `role`, `dosen_id`, `mahasiswa_id`) VALUES
  ('tu_admin',
   '$2a$10$zdTnsINg7az05HUCIQxO2OXGl9ONSOQMmAYbVjs2uXLxrXuAnJCx6',
   'tata_usaha', NULL, NULL),

  ('dosen_andi',
   '$2a$10$zdTnsINg7az05HUCIQxO2OXGl9ONSOQMmAYbVjs2uXLxrXuAnJCx6',
   'dosen', 1, NULL),

  ('mhs_budi',
   '$2a$10$zdTnsINg7az05HUCIQxO2OXGl9ONSOQMmAYbVjs2uXLxrXuAnJCx6',
   'mahasiswa', NULL, 1);
