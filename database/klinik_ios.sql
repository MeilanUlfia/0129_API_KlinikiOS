CREATE DATABASE IF NOT EXISTS klinik_ios
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE klinik_ios;

CREATE TABLE pengguna (
  id_pengguna INT AUTO_INCREMENT PRIMARY KEY,
  nama        VARCHAR(100) NOT NULL,
  email       VARCHAR(100) NOT NULL UNIQUE,
  no_hp       VARCHAR(15)  NOT NULL,
  kata_sandi  VARCHAR(255) NOT NULL,
  peran       ENUM('admin','pelanggan') NOT NULL DEFAULT 'pelanggan'
) ENGINE=InnoDB;

CREATE TABLE perangkat (
  id_perangkat INT AUTO_INCREMENT PRIMARY KEY,
  kategori     ENUM('iPhone','iPad') NOT NULL,
  nama_model   VARCHAR(100) NOT NULL,
  UNIQUE KEY uq_perangkat (kategori, nama_model)
) ENGINE=InnoDB;

CREATE TABLE layanan (
  id_layanan   INT AUTO_INCREMENT PRIMARY KEY,
  nama_layanan VARCHAR(100) NOT NULL UNIQUE,
  biaya_jasa   INT NOT NULL,
  CONSTRAINT chk_layanan_biaya CHECK (biaya_jasa BETWEEN 1000 AND 10000000)
) ENGINE=InnoDB;

CREATE TABLE sparepart (
  id_sparepart   INT AUTO_INCREMENT PRIMARY KEY,
  id_perangkat   INT NOT NULL,
  id_layanan     INT NOT NULL,
  nama_sparepart VARCHAR(150) NOT NULL,
  harga          INT NOT NULL,
  UNIQUE KEY uq_sparepart (id_perangkat, id_layanan),
  CONSTRAINT chk_sparepart_harga CHECK (harga BETWEEN 1 AND 50000000),
  CONSTRAINT fk_sparepart_perangkat FOREIGN KEY (id_perangkat)
    REFERENCES perangkat (id_perangkat) ON DELETE RESTRICT,
  CONSTRAINT fk_sparepart_layanan FOREIGN KEY (id_layanan)
    REFERENCES layanan (id_layanan) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE pengaduan (
  id_pengaduan      INT AUTO_INCREMENT PRIMARY KEY,
  id_pengguna       INT NOT NULL,
  id_perangkat      INT NOT NULL,
  id_layanan        INT NULL,
  keluhan           TEXT NOT NULL,
  foto_path         VARCHAR(255) NULL,
  status            ENUM('Diadukan','Bisa Ditangani','Perlu Cek Langsung','Tidak Bisa Ditangani')
                    NOT NULL DEFAULT 'Diadukan',
  catatan_admin     TEXT NULL,
  tanggal_pengaduan TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_pengaduan_keluhan CHECK (CHAR_LENGTH(keluhan) BETWEEN 10 AND 1000),
  CONSTRAINT fk_pengaduan_pengguna FOREIGN KEY (id_pengguna)
    REFERENCES pengguna (id_pengguna) ON DELETE RESTRICT,
  CONSTRAINT fk_pengaduan_perangkat FOREIGN KEY (id_perangkat)
    REFERENCES perangkat (id_perangkat) ON DELETE RESTRICT,
  CONSTRAINT fk_pengaduan_layanan FOREIGN KEY (id_layanan)
    REFERENCES layanan (id_layanan) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE invoice (
  id_invoice         INT AUTO_INCREMENT PRIMARY KEY,
  id_pengaduan       INT NOT NULL UNIQUE,
  no_invoice         VARCHAR(25)  NOT NULL UNIQUE,
  nama_perangkat     VARCHAR(100) NOT NULL,
  nama_layanan       VARCHAR(100) NOT NULL,
  nama_sparepart     VARCHAR(150) NOT NULL,
  biaya_jasa         INT NOT NULL,
  harga_sparepart    INT NOT NULL,
  total              INT NOT NULL,
  alasan_perubahan   TEXT NULL,
  tanggal_terbit     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tanggal_diperbarui TIMESTAMP NULL DEFAULT NULL,
  CONSTRAINT chk_invoice_biaya CHECK (biaya_jasa BETWEEN 1000 AND 10000000),
  CONSTRAINT chk_invoice_harga CHECK (harga_sparepart BETWEEN 1 AND 50000000),
  CONSTRAINT chk_invoice_total CHECK (total = biaya_jasa + harga_sparepart),
  CONSTRAINT fk_invoice_pengaduan FOREIGN KEY (id_pengaduan)
    REFERENCES pengaduan (id_pengaduan) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Tabel teknis untuk refresh token (tidak termasuk ERD dan kamus data)
CREATE TABLE token_penyegaran (
  id_token         INT AUTO_INCREMENT PRIMARY KEY,
  id_pengguna      INT NOT NULL,
  token_hash       VARCHAR(255) NOT NULL UNIQUE,
  kedaluwarsa_pada DATETIME NOT NULL,
  CONSTRAINT fk_token_pengguna FOREIGN KEY (id_pengguna)
    REFERENCES pengguna (id_pengguna) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Akun Admin dibuat lewat skrip seed backend (kata sandi di-hash bcrypt).