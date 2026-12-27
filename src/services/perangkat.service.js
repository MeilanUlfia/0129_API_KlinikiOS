const pool = require('../config/database');
const { buatError, polaCari } = require('../utils/helper');

const PESAN_TIDAK_ADA = 'Perangkat tidak ditemukan';
const PESAN_SUDAH_ADA = 'Perangkat dengan kategori dan nama model ini sudah terdaftar';

class PerangkatService {
  // Mengambil daftar perangkat dengan pencarian nama model dan filter kategori
  static async daftar({ cari, kategori }) {
    let sql = 'SELECT id_perangkat, kategori, nama_model FROM perangkat WHERE 1 = 1';
    const nilai = [];

    if (cari) {
      sql += ' AND nama_model LIKE ?';
      nilai.push(polaCari(cari));
    }
    if (kategori) {
      sql += ' AND kategori = ?';
      nilai.push(kategori);
    }
    sql += ' ORDER BY kategori, nama_model';

    const [baris] = await pool.query(sql, nilai);
    return baris;
  }

  // Mengambil satu perangkat berdasarkan id
  static async detail(id) {
    const [baris] = await pool.query(
      'SELECT id_perangkat, kategori, nama_model FROM perangkat WHERE id_perangkat = ?',
      [id]
    );
    if (baris.length === 0) throw buatError(404, PESAN_TIDAK_ADA);
    return baris[0];
  }

  // Memastikan kombinasi kategori dan nama model belum dipakai perangkat lain
  static async cekDuplikat(data, idDikecualikan = 0) {
    const [baris] = await pool.query(
      'SELECT id_perangkat FROM perangkat WHERE kategori = ? AND LOWER(nama_model) = LOWER(?) AND id_perangkat <> ?',
      [data.kategori, data.nama_model, idDikecualikan]
    );
    if (baris.length > 0) throw buatError(409, PESAN_SUDAH_ADA);
  }

  // Menambah perangkat baru
  static async tambah(data) {
    await this.cekDuplikat(data);
    try {
      const [hasil] = await pool.query(
        'INSERT INTO perangkat (kategori, nama_model) VALUES (?, ?)',
        [data.kategori, data.nama_model]
      );
      return { id_perangkat: hasil.insertId, ...data };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw buatError(409, PESAN_SUDAH_ADA);
      throw error;
    }
  }

  // Mengubah data perangkat
  static async ubah(id, data) {
    await this.detail(id);
    await this.cekDuplikat(data, id);
    try {
      await pool.query(
        'UPDATE perangkat SET kategori = ?, nama_model = ? WHERE id_perangkat = ?',
        [data.kategori, data.nama_model, id]
      );
      return { id_perangkat: id, ...data };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw buatError(409, PESAN_SUDAH_ADA);
      throw error;
    }
  }

  // Menghapus perangkat yang tidak dipakai sparepart atau pengaduan
  static async hapus(id) {
    await this.detail(id);
    try {
      await pool.query('DELETE FROM perangkat WHERE id_perangkat = ?', [id]);
    } catch (error) {
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        throw buatError(409, 'Perangkat tidak dapat dihapus karena masih digunakan sparepart atau pengaduan');
      }
      throw error;
    }
  }
}

module.exports = PerangkatService;