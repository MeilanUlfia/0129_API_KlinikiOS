const pool = require('../config/database');
const { buatError, polaCari } = require('../utils/helper');

const PESAN_TIDAK_ADA = 'Sparepart tidak ditemukan';
const PESAN_SUDAH_ADA = 'Perangkat dan layanan ini sudah memiliki sparepart';

const KOLOM = `s.id_sparepart, s.id_perangkat, p.kategori, p.nama_model,
               s.id_layanan, l.nama_layanan, s.nama_sparepart, s.harga
          FROM sparepart s
          JOIN perangkat p ON p.id_perangkat = s.id_perangkat
          JOIN layanan l ON l.id_layanan = s.id_layanan`;

class SparepartService {
  // Mengambil daftar sparepart dengan pencarian nama serta filter perangkat dan layanan
  static async daftar({ cari, idPerangkat, idLayanan }) {
    let sql = `SELECT ${KOLOM} WHERE 1 = 1`;
    const nilai = [];

    if (cari) {
      sql += ' AND s.nama_sparepart LIKE ?';
      nilai.push(polaCari(cari));
    }
    if (idPerangkat) {
      sql += ' AND s.id_perangkat = ?';
      nilai.push(idPerangkat);
    }
    if (idLayanan) {
      sql += ' AND s.id_layanan = ?';
      nilai.push(idLayanan);
    }
    sql += ' ORDER BY p.kategori, p.nama_model, l.nama_layanan';

    const [baris] = await pool.query(sql, nilai);
    return baris;
  }

  // Mengambil satu sparepart berdasarkan id
  static async detail(id) {
    const [baris] = await pool.query(`SELECT ${KOLOM} WHERE s.id_sparepart = ?`, [id]);
    if (baris.length === 0) throw buatError(404, PESAN_TIDAK_ADA);
    return baris[0];
  }

  // Memastikan perangkat dan layanan yang dipilih ada di database
  static async cekInduk(data) {
    const [perangkat] = await pool.query(
      'SELECT id_perangkat FROM perangkat WHERE id_perangkat = ?',
      [data.id_perangkat]
    );
    if (perangkat.length === 0) throw buatError(404, 'Perangkat tidak ditemukan');

    const [layanan] = await pool.query(
      'SELECT id_layanan FROM layanan WHERE id_layanan = ?',
      [data.id_layanan]
    );
    if (layanan.length === 0) throw buatError(404, 'Layanan tidak ditemukan');
  }

  // Memastikan kombinasi perangkat dan layanan belum memiliki sparepart lain
  static async cekDuplikat(data, idDikecualikan = 0) {
    const [baris] = await pool.query(
      'SELECT id_sparepart FROM sparepart WHERE id_perangkat = ? AND id_layanan = ? AND id_sparepart <> ?',
      [data.id_perangkat, data.id_layanan, idDikecualikan]
    );
    if (baris.length > 0) throw buatError(409, PESAN_SUDAH_ADA);
  }

  // Menambah sparepart baru
  static async tambah(data) {
    await this.cekInduk(data);
    await this.cekDuplikat(data);
    try {
      const [hasil] = await pool.query(
        'INSERT INTO sparepart (id_perangkat, id_layanan, nama_sparepart, harga) VALUES (?, ?, ?, ?)',
        [data.id_perangkat, data.id_layanan, data.nama_sparepart, data.harga]
      );
      return this.detail(hasil.insertId);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw buatError(409, PESAN_SUDAH_ADA);
      throw error;
    }
  }

  // Mengubah data sparepart tanpa mengubah invoice yang sudah terbit
  static async ubah(id, data) {
    await this.detail(id);
    await this.cekInduk(data);
    await this.cekDuplikat(data, id);
    try {
      await pool.query(
        'UPDATE sparepart SET id_perangkat = ?, id_layanan = ?, nama_sparepart = ?, harga = ? WHERE id_sparepart = ?',
        [data.id_perangkat, data.id_layanan, data.nama_sparepart, data.harga, id]
      );
      return this.detail(id);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw buatError(409, PESAN_SUDAH_ADA);
      throw error;
    }
  }

  // Menghapus sparepart, invoice yang sudah terbit tetap menyimpan salinannya
  static async hapus(id) {
    await this.detail(id);
    await pool.query('DELETE FROM sparepart WHERE id_sparepart = ?', [id]);
  }
}

module.exports = SparepartService;