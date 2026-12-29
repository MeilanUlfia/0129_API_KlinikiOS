const crypto = require('crypto');
const pool = require('../config/database');
const { buatError, polaCari } = require('../utils/helper');

const PESAN_TIDAK_ADA = 'Invoice tidak ditemukan';
const CATATAN_DIBATALKAN = 'Invoice dibatalkan oleh Admin. Pengaduan Anda akan dianalisis ulang.';

const KOLOM = `i.id_invoice, i.id_pengaduan, a.id_pengguna, u.nama AS nama_pelanggan, u.no_hp,
               i.no_invoice, i.nama_perangkat, i.nama_layanan, i.nama_sparepart,
               i.biaya_jasa, i.harga_sparepart, i.total, i.alasan_perubahan,
               i.tanggal_terbit, i.tanggal_diperbarui
          FROM invoice i
          JOIN pengaduan a ON a.id_pengaduan = i.id_pengaduan
          JOIN pengguna u ON u.id_pengguna = a.id_pengguna`;

// Tanggal hari ini dalam WIB berformat YYYYMMDD untuk nomor invoice
const tanggalNomor = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date()).replace(/-/g, '');

class InvoiceService {
  // Mengambil daftar invoice dengan pencarian nomor invoice atau nama pelanggan
  static async daftar({ cari }) {
    let sql = `SELECT ${KOLOM}`;
    const nilai = [];
    if (cari) {
      sql += ' WHERE i.no_invoice LIKE ? OR u.nama LIKE ?';
      nilai.push(polaCari(cari), polaCari(cari));
    }
    sql += ' ORDER BY i.tanggal_terbit DESC, i.id_invoice DESC';
    const [baris] = await pool.query(sql, nilai);
    return baris;
  }

  // Mengambil satu invoice, Pelanggan hanya boleh membuka invoice miliknya
  static async detail(id, pengguna, koneksi = pool) {
    const [baris] = await koneksi.query(`SELECT ${KOLOM} WHERE i.id_invoice = ?`, [id]);
    if (baris.length === 0) throw buatError(404, PESAN_TIDAK_ADA);
    if (pengguna && pengguna.peran === 'pelanggan' && baris[0].id_pengguna !== pengguna.id_pengguna) {
      throw buatError(403, 'Akses ditolak untuk invoice ini');
    }
    return baris[0];
  }

  // Menerbitkan invoice dan mengubah status pengaduan menjadi Bisa Ditangani dalam satu transaksi
  static async terbitkan(data) {
    const koneksi = await pool.getConnection();
    try {
      await koneksi.beginTransaction();

      const [pengaduan] = await koneksi.query(
        `SELECT a.id_pengaduan, a.id_perangkat, a.status, p.nama_model
           FROM pengaduan a JOIN perangkat p ON p.id_perangkat = a.id_perangkat
          WHERE a.id_pengaduan = ? FOR UPDATE`,
        [data.id_pengaduan]
      );
      if (pengaduan.length === 0) throw buatError(404, 'Pengaduan tidak ditemukan');

      const [sudahAda] = await koneksi.query('SELECT id_invoice FROM invoice WHERE id_pengaduan = ?', [data.id_pengaduan]);
      if (sudahAda.length > 0) throw buatError(409, 'Pengaduan ini sudah memiliki invoice');
      if (pengaduan[0].status !== 'Diadukan') {
        throw buatError(409, 'Invoice hanya dapat diterbitkan dari pengaduan berstatus Diadukan');
      }

      const [layanan] = await koneksi.query('SELECT nama_layanan FROM layanan WHERE id_layanan = ?', [data.id_layanan]);
      if (layanan.length === 0) throw buatError(404, 'Layanan tidak ditemukan');

      const [sparepart] = await koneksi.query(
        'SELECT nama_sparepart FROM sparepart WHERE id_perangkat = ? AND id_layanan = ?',
        [pengaduan[0].id_perangkat, data.id_layanan]
      );
      if (sparepart.length === 0) throw buatError(404, 'Sparepart tidak tersedia');

      // Nomor sementara diganti setelah id invoice diketahui agar nomor tidak pernah dipakai ulang
      const [hasil] = await koneksi.query(
        `INSERT INTO invoice (id_pengaduan, no_invoice, nama_perangkat, nama_layanan, nama_sparepart,
                              biaya_jasa, harga_sparepart, total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.id_pengaduan,
          `TMP-${crypto.randomBytes(8).toString('hex')}`,
          pengaduan[0].nama_model,
          layanan[0].nama_layanan,
          sparepart[0].nama_sparepart,
          data.biaya_jasa,
          data.harga_sparepart,
          data.biaya_jasa + data.harga_sparepart,
        ]
      );
      const noInvoice = `INV-${tanggalNomor()}-${String(hasil.insertId).padStart(4, '0')}`;
      await koneksi.query('UPDATE invoice SET no_invoice = ? WHERE id_invoice = ?', [noInvoice, hasil.insertId]);

      await koneksi.query(
        "UPDATE pengaduan SET status = 'Bisa Ditangani', id_layanan = ?, catatan_admin = ? WHERE id_pengaduan = ?",
        [data.id_layanan, data.catatan_admin, data.id_pengaduan]
      );

      await koneksi.commit();
      return this.detail(hasil.insertId);
    } catch (error) {
      await koneksi.rollback();
      if (error.code === 'ER_DUP_ENTRY') throw buatError(409, 'Pengaduan ini sudah memiliki invoice');
      throw error;
    } finally {
      koneksi.release();
    }
  }

  // Mengubah biaya invoice, total dihitung ulang dan tanggal perubahan dicatat
  static async ubah(id, data) {
    await this.detail(id);
    await pool.query(
      `UPDATE invoice SET biaya_jasa = ?, harga_sparepart = ?, total = ?, alasan_perubahan = ?,
                          tanggal_diperbarui = CURRENT_TIMESTAMP
        WHERE id_invoice = ?`,
      [data.biaya_jasa, data.harga_sparepart, data.biaya_jasa + data.harga_sparepart, data.alasan_perubahan, id]
    );
    return this.detail(id);
  }

  // Menghapus invoice dan mengembalikan pengaduan menjadi Diadukan dalam satu transaksi
  static async hapus(id) {
    const koneksi = await pool.getConnection();
    try {
      await koneksi.beginTransaction();
      const invoice = await this.detail(id, null, koneksi);
      await koneksi.query('DELETE FROM invoice WHERE id_invoice = ?', [id]);
      await koneksi.query(
        "UPDATE pengaduan SET status = 'Diadukan', id_layanan = NULL, catatan_admin = ? WHERE id_pengaduan = ?",
        [CATATAN_DIBATALKAN, invoice.id_pengaduan]
      );
      await koneksi.commit();
    } catch (error) {
      await koneksi.rollback();
      throw error;
    } finally {
      koneksi.release();
    }
  }
}

module.exports = InvoiceService;