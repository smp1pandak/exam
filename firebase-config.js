// =====================================================================
//  PANSA UJIAN - KONFIGURASI FIREBASE  (satu-satunya berkas yang HARUS diedit)
//
//  Tiap kelas memakai proyek Firebase SENDIRI (kuota gratis terpisah).
//  Untuk tiap proyek: Firebase Console > Project settings > Your apps > aplikasi web,
//  salin nilai firebaseConfig ke slot kelas yang sesuai di bawah (ganti semua teks ISI_...).
//  Berkas ini JANGAN ditimpa saat memperbarui aplikasi (simpan isinya).
// =====================================================================
export const KONFIG_KELAS = {
  7: {
    apiKey: "AIzaSyBVvZIySXHltSlHGRhGf1gjCwyDchTVeKE",
  authDomain: "pansa-kelas7.firebaseapp.com",
  projectId: "pansa-kelas7",
  storageBucket: "pansa-kelas7.firebasestorage.app",
  messagingSenderId: "661822441528",
  appId: "1:661822441528:web:d76cf191f4d464414bbecd"
  },
  8: {
    apiKey: "AIzaSyBSZGStirwkln662Qzv40t8qTZLkxT6Vmg",
  authDomain: "pansa-kelas8.firebaseapp.com",
  projectId: "pansa-kelas8",
  storageBucket: "pansa-kelas8.firebasestorage.app",
  messagingSenderId: "777232847464",
  appId: "1:777232847464:web:7aec24ffc26dd4f91721dd"
  },
  9: {
    apiKey: "AIzaSyDBLhZR2ee2eHv1kkusB6z3d2ZvW3vrBnM",
  authDomain: "pansa-kelas9.firebaseapp.com",
  projectId: "pansa-kelas9",
  storageBucket: "pansa-kelas9.firebasestorage.app",
  messagingSenderId: "351339555111",
  appId: "1:351339555111:web:9762ec4c6be4ac9a2c2102"
  }
};

// Kelas terpilih (diatur oleh kelas.js / halaman pilih-kelas.html)
export const KELAS_AKTIF = (typeof window !== "undefined" && window.PANSA_KELAS) ? String(window.PANSA_KELAS) : "9";
export const firebaseConfig = KONFIG_KELAS[KELAS_AKTIF];

// Akhiran alamat email "palsu" untuk login username. Jangan diubah setelah akun dibuat.
export const EMAIL_DOMAIN = "smp1pandak.sch.id";

// Nama sekolah (tampil di halaman login)
export const NAMA_SEKOLAH = "SMP Negeri 1 Pandak";

// Jarak "denyut" simpan jawaban + tanda hidup siswa ke server (detik).
//   360 (bawaan) = tiap 6 menit. Cukup untuk 3 mapel sehari per kelas (±224 siswa) dalam kuota gratis Firebase.
//   Status "Terputus" di Monitoring muncul bila tidak ada kabar > 2 x nilai ini + 1 menit (13 menit untuk 360).
//   Makin kecil = deteksi lebih cepat tetapi memakai kuota tulis lebih banyak (jangan di bawah 240).
//   Jawaban SELALU tersimpan di perangkat siswa; denyut hanya salinan ke server.
export const SIMPAN_TIAP_DETIK = 360;
