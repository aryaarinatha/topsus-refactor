-- =====================================================================
-- Schema database Sistem KRS
-- Hanya 3 tabel utama: dosen, mahasiswa, user
-- =====================================================================

-- Drop tables jika sudah ada (urutan dibalik karena foreign key)
DROP TABLE IF EXISTS `user`;
DROP TABLE IF EXISTS `mahasiswa`;
DROP TABLE IF EXISTS `dosen`;

-- ---------------------------------------------------------------------
-- Tabel dosen
-- ---------------------------------------------------------------------
CREATE TABLE `dosen` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nidn` VARCHAR(20) NOT NULL,
  `nama` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `no_hp` VARCHAR(20) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_dosen_nidn` (`nidn`),
  UNIQUE KEY `uq_dosen_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Tabel mahasiswa
-- ---------------------------------------------------------------------
CREATE TABLE `mahasiswa` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nim` VARCHAR(20) NOT NULL,
  `nama` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `angkatan` SMALLINT UNSIGNED NOT NULL,
  `prodi` VARCHAR(100) NOT NULL,
  `dosen_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_mahasiswa_nim` (`nim`),
  UNIQUE KEY `uq_mahasiswa_email` (`email`),
  KEY `fk_mahasiswa_dosen_idx` (`dosen_id`),
  CONSTRAINT `fk_mahasiswa_dosen`
    FOREIGN KEY (`dosen_id`) REFERENCES `dosen` (`id`)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Tabel user
-- ---------------------------------------------------------------------
CREATE TABLE `user` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('tata_usaha', 'dosen', 'mahasiswa') NOT NULL,
  `dosen_id` INT UNSIGNED DEFAULT NULL,
  `mahasiswa_id` INT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_username` (`username`),
  KEY `fk_user_dosen_idx` (`dosen_id`),
  KEY `fk_user_mahasiswa_idx` (`mahasiswa_id`),
  CONSTRAINT `fk_user_dosen`
    FOREIGN KEY (`dosen_id`) REFERENCES `dosen` (`id`)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  CONSTRAINT `fk_user_mahasiswa`
    FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
