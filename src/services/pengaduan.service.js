const pool = require('../config/database');
const { buatError, polaCari } = require('../utils/helper');
const { hapusFoto } = require('../config/upload');
const { STATUS } = require('../validations/pengaduan.validation');

const PESAN_TIDAK_ADA = 'Pengaduan tidak ditemukan';

const KOLOM = `a.id_pengaduan, a.id_pengguna, u.nama AS nama_pelanggan, u.no_hp,
               a.id_perangkat, p.kategori, p.nama_model,
               a.id_layanan, l.nama_layanan,
               a.keluhan, a.foto_path, a.status, a.catatan_admin, a.tanggal_pengaduan,
               i.id_invoice, (i.tanggal_diperbarui IS NOT NULL) AS invoice_diperbarui
          FROM pengaduan a
          JOIN pengguna u ON u.id_pengguna = a.id_pengguna
          JOIN perangkat p ON p.id_perangkat = a.id_perangkat
          LEFT JOIN layanan l ON l.id_layanan = a.id_layanan
          LEFT JOIN invoice i ON i.id_pengaduan = a.id_pengaduan`;

// Mengubah nilai 0/1 dari MySQL menjadi boolean
const rapikanBaris = (baris) => ({ ...baris, invoice_diperbarui: Boolean(baris.invoice_diperbarui) });

class PengaduanService {
  // Mengambil daftar pengaduan, Pelanggan hanya melihat miliknya, terbaru di atas
  static async daftar(pengguna, { cari, status }) {
    let sql = `SELECT ${KOLOM} WHERE 1 = 1`;
    const nilai = [];

    if (pengguna.peran === 'pelanggan') {
      sql += ' AND a.id_pengguna = ?';
      nilai.push(pengguna.id_pengguna);
    }
    if (cari) {
      sql += ' AND (u.nama LIKE ? OR p.nama_model LIKE ? OR a.keluhan LIKE ?)';
      nilai.push(polaCari(cari), polaCari(cari), polaCari(cari));
    }
    if (status) {
      sql += ' AND a.status = ?';
      nilai.push(status);
    }
    sql += ' ORDER BY a.tanggal_pengaduan DESC, a.id_pengaduan DESC';

    const [baris] = await pool.query(sql, nilai);
    return baris.map(rapikanBaris);
  }

  // Menghitung jumlah pengaduan untuk setiap status
  static async ringkasan() {
    const [baris] = await pool.query('SELECT status, COUNT(*) AS jumlah FROM pengaduan GROUP BY status');
    const hasil = { total: 0 };
    STATUS.forEach((status) => { hasil[status] = 0; });
    baris.forEach((item) => {
      hasil[item.status] = item.jumlah;
      hasil.total += item.jumlah;
    });
    return hasil;
  }

  // Mengambil satu pengaduan, Pelanggan hanya boleh membuka miliknya
  static async detail(id, pengguna) {
    const [baris] = await pool.query(`SELECT ${KOLOM} WHERE a.id_pengaduan = ?`, [id]);
    if (baris.length === 0) throw buatError(404, PESAN_TIDAK_ADA);
    const data = rapikanBaris(baris[0]);
    if (pengguna && pengguna.peran === 'pelanggan' && data.id_pengguna !== pengguna.id_pengguna) {
      throw buatError(403, 'Akses ditolak untuk pengaduan ini');
    }
    return data;
  }

  // Memastikan perangkat yang dipilih ada di database
  static async cekPerangkat(idPerangkat) {
    const [baris] = await pool.query('SELECT id_perangkat FROM perangkat WHERE id_perangkat = ?', [idPerangkat]);
    if (baris.length === 0) throw buatError(404, 'Perangkat tidak ditemukan');
  }

  // Memastikan pengaduan milik Pelanggan ini dan masih berstatus Diadukan
  static async cekBolehDiubah(id, pengguna) {
    const data = await this.detail(id, pengguna);
    if (data.status !== 'Diadukan') {
      throw buatError(409, 'Pengaduan hanya dapat diubah atau dihapus saat berstatus Diadukan');
    }
    return data;
  }

  // Membuat pengaduan baru, pemilik, status, dan tanggal ditetapkan backend
  static async tambah(pengguna, data, namaFoto) {
    try {
      await this.cekPerangkat(data.id_perangkat);
      const [hasil] = await pool.query(
        'INSERT INTO pengaduan (id_pengguna, id_perangkat, keluhan, foto_path) VALUES (?, ?, ?, ?)',
        [pengguna.id_pengguna, data.id_perangkat, data.keluhan, namaFoto]
      );
      return this.detail(hasil.insertId);
    } catch (error) {
      hapusFoto(namaFoto);
      throw error;
    }
  }

  // Mengubah perangkat, keluhan, dan foto pengaduan berstatus Diadukan
  static async ubah(id, pengguna, data, namaFoto) {
    try {
      const lama = await this.cekBolehDiubah(id, pengguna);
      await this.cekPerangkat(data.id_perangkat);
      let fotoBaru = lama.foto_path;
      if (namaFoto) fotoBaru = namaFoto;
      else if (data.hapus_foto) fotoBaru = null;

      await pool.query(
        'UPDATE pengaduan SET id_perangkat = ?, keluhan = ?, foto_path = ? WHERE id_pengaduan = ?',
        [data.id_perangkat, data.keluhan, fotoBaru, id]
      );
      if (lama.foto_path && lama.foto_path !== fotoBaru) hapusFoto(lama.foto_path);
      return this.detail(id);
    } catch (error) {
      hapusFoto(namaFoto);
      throw error;
    }
  }

  // Menghapus pengaduan berstatus Diadukan beserta berkas fotonya
  static async hapus(id, pengguna) {
    const lama = await this.cekBolehDiubah(id, pengguna);
    await pool.query('DELETE FROM pengaduan WHERE id_pengaduan = ?', [id]);
    hapusFoto(lama.foto_path);
  }

  // Memastikan pengaduan belum memiliki invoice sebelum dianalisis
  static async cekBelumAdaInvoice(id) {
    const data = await this.detail(id);
    if (data.id_invoice) {
      throw buatError(409, 'Pengaduan sudah memiliki invoice sehingga tidak dapat dianalisis ulang');
    }
    return data;
  }

  // Mencari sparepart untuk perangkat pengaduan dan layanan yang dipilih Admin
  static async cekSparepart(id, idLayanan) {
    const pengaduan = await this.cekBelumAdaInvoice(id);
    const [layanan] = await pool.query(
      'SELECT id_layanan, nama_layanan, biaya_jasa FROM layanan WHERE id_layanan = ?',
      [idLayanan]
    );
    if (layanan.length === 0) throw buatError(404, 'Layanan tidak ditemukan');

    const [sparepart] = await pool.query(
      'SELECT id_sparepart, nama_sparepart, harga FROM sparepart WHERE id_perangkat = ? AND id_layanan = ?',
      [pengaduan.id_perangkat, idLayanan]
    );
    if (sparepart.length === 0) throw buatError(404, 'Sparepart tidak tersedia');

    return {
      id_pengaduan: pengaduan.id_pengaduan,
      nama_perangkat: pengaduan.nama_model,
      id_layanan: layanan[0].id_layanan,
      nama_layanan: layanan[0].nama_layanan,
      id_sparepart: sparepart[0].id_sparepart,
      nama_sparepart: sparepart[0].nama_sparepart,
      biaya_jasa: layanan[0].biaya_jasa,
      harga_sparepart: sparepart[0].harga,
      total: layanan[0].biaya_jasa + sparepart[0].harga,
    };
  }

  // Menyimpan hasil analisis Tidak Bisa Ditangani atau Perlu Cek Langsung
  static async analisis(id, data) {
    const pengaduan = await this.cekBelumAdaInvoice(id);
    if (data.id_layanan) {
      const [layanan] = await pool.query('SELECT id_layanan FROM layanan WHERE id_layanan = ?', [data.id_layanan]);
      if (layanan.length === 0) throw buatError(404, 'Layanan tidak ditemukan');

      // Tidak Bisa Ditangani hanya untuk kombinasi perangkat dan layanan yang belum memiliki sparepart
      const [sparepart] = await pool.query(
        'SELECT id_sparepart FROM sparepart WHERE id_perangkat = ? AND id_layanan = ?',
        [pengaduan.id_perangkat, data.id_layanan]
      );
      if (sparepart.length > 0) {
        throw buatError(409, 'Sparepart tersedia sehingga pengaduan tidak dapat ditetapkan Tidak Bisa Ditangani');
      }
    }
    await pool.query(
      'UPDATE pengaduan SET status = ?, id_layanan = ?, catatan_admin = ? WHERE id_pengaduan = ?',
      [data.status, data.id_layanan, data.catatan_admin, id]
    );
    return this.detail(id);
  }
}

module.exports = PengaduanService;