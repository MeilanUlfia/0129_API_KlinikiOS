const pool = require('../config/database');
const { buatError, polaCari } = require('../utils/helper');

const PESAN_TIDAK_ADA = 'Layanan tidak ditemukan';
const PESAN_SUDAH_ADA = 'Nama layanan sudah terdaftar';

class LayananService {
  // Mengambil daftar layanan dengan pencarian nama layanan
  static async daftar({ cari }) {
    let sql = 'SELECT id_layanan, nama_layanan, biaya_jasa FROM layanan';
    const nilai = [];

    if (cari) {
      sql += ' WHERE nama_layanan LIKE ?';
      nilai.push(polaCari(cari));
    }
    sql += ' ORDER BY nama_layanan';

    const [baris] = await pool.query(sql, nilai);
    return baris;
  }

  // Mengambil satu layanan berdasarkan id
  static async detail(id) {
    const [baris] = await pool.query(
      'SELECT id_layanan, nama_layanan, biaya_jasa FROM layanan WHERE id_layanan = ?',
      [id]
    );
    if (baris.length === 0) throw buatError(404, PESAN_TIDAK_ADA);
    return baris[0];
  }

  // Memastikan nama layanan belum dipakai layanan lain
  static async cekDuplikat(namaLayanan, idDikecualikan = 0) {
    const [baris] = await pool.query(
      'SELECT id_layanan FROM layanan WHERE LOWER(nama_layanan) = LOWER(?) AND id_layanan <> ?',
      [namaLayanan, idDikecualikan]
    );
    if (baris.length > 0) throw buatError(409, PESAN_SUDAH_ADA);
  }

  // Menambah layanan baru
  static async tambah(data) {
    await this.cekDuplikat(data.nama_layanan);
    try {
      const [hasil] = await pool.query(
        'INSERT INTO layanan (nama_layanan, biaya_jasa) VALUES (?, ?)',
        [data.nama_layanan, data.biaya_jasa]
      );
      return { id_layanan: hasil.insertId, ...data };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw buatError(409, PESAN_SUDAH_ADA);
      throw error;
    }
  }

  // Mengubah data layanan tanpa mengubah invoice yang sudah terbit
  static async ubah(id, data) {
    await this.detail(id);
    await this.cekDuplikat(data.nama_layanan, id);
    try {
      await pool.query(
        'UPDATE layanan SET nama_layanan = ?, biaya_jasa = ? WHERE id_layanan = ?',
        [data.nama_layanan, data.biaya_jasa, id]
      );
      return { id_layanan: id, ...data };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw buatError(409, PESAN_SUDAH_ADA);
      throw error;
    }
  }

  // Menghapus layanan yang tidak dipakai sparepart atau pengaduan
  static async hapus(id) {
    await this.detail(id);
    try {
      await pool.query('DELETE FROM layanan WHERE id_layanan = ?', [id]);
    } catch (error) {
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        throw buatError(409, 'Layanan tidak dapat dihapus karena masih digunakan sparepart atau pengaduan');
      }
      throw error;
    }
  }
}

module.exports = LayananService;