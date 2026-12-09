# DATA SEKOLAH (sudah terisi di berkas ini)

| Hal | Nilai |
|---|---|
| Repository GitHub | https://github.com/smp1pandak/exam.git (nama: `exam`) |
| Alamat **siswa** | https://smp1pandak.github.io/exam/ |
| Alamat **guru** | https://smp1pandak.github.io/exam/guru.html |
| Alamat **admin** | https://smp1pandak.github.io/exam/admin.html |
| Authorized domain Firebase | `smp1pandak.github.io` (tanpa https dan tanpa /exam) |
| Proyek Firebase | `pansa-kelas7`, `pansa-kelas8`, `pansa-kelas9` |
| Email admin pertama (Authentication → Add user) | `admin@smp1pandak.sch.id` |
| Login di aplikasi | Username: `admin` (aplikasi otomatis menambah `@smp1pandak.sch.id`) |
| Base URL APK | `https://smp1pandak.github.io/exam/` (sudah terisi) |

**Di `firebase-config.js` hanya 3 nilai per kelas yang perlu Anda tempel dari Firebase:** `apiKey`, `messagingSenderId`, `appId`. Nama proyek sudah terisi. Jika Firebase menambahkan angka di belakang nama proyek (mis. `pansa-kelas7-a1b2c`), samakan `projectId`, `authDomain`, `storageBucket` dengan yang tampil di Firebase.

**Jangan ubah `EMAIL_DOMAIN` (`smp1pandak.sch.id`) setelah akun dibuat.** Email ini hanya nama internal, tidak perlu kotak surat sungguhan.

---

# MULAI DI SINI – Pasang dalam 10 langkah

Baca ini dulu. Penjelasan lengkap tiap langkah ada di `PANDUAN-LENGKAP-DARI-AWAL.md`.

| No | Kerjakan | Di mana |
|---|---|---|
| 1 | Ekstrak zip ini. Buat repository GitHub `exam` di akun `smp1pandak` (Public) — https://github.com/smp1pandak/exam.git, unggah **semua isi** zip (termasuk folder `templates`), aktifkan **Settings → Pages** (branch `main`, root). | github.com |
| 2 | Buat **3 proyek Firebase** (kelas 7, 8, 9): paket **Spark gratis**, aktifkan **Authentication → Email/Password**, buat **Firestore Database** (Jakarta, production). | console.firebase.google.com |
| 3 | Di tiap proyek: Firestore → **Rules** → tempel isi `firestore.rules` → **Publish**. | Firebase |
| 4 | Di tiap proyek: daftarkan **aplikasi Web** (`</>`) dan **salin `firebaseConfig`**. | Firebase |
| 5 | Di tiap proyek: Authentication → tambah domain `smp1pandak.github.io` (Settings → Authorized domains). | Firebase |
| 6 | Di tiap proyek: buat **akun admin pertama** (Authentication → Add user `admin@smp1pandak.sch.id`, lalu dokumen `users/UID` dengan `role=admin`, `nama`, `username=admin`). | Firebase |
| 7 | Di GitHub, edit **`firebase-config.js`**: tempel 3 `firebaseConfig` ke blok 7, 8, 9. **Hanya ini yang diedit.** Commit. | GitHub |
| 8 | Buka `.../exam/admin.html` (Ctrl+Shift+R) → pilih kelas → login `admin`. Impor siswa dan guru (**beberapa hari sebelum ujian**; 100 akun/jam, pakai hotspot HP untuk mempercepat). | Web |
| 9 | Buat **Paket Soal** → buat **Jadwal Ujian** (pilih paket A/B/C, token, PIN, jadwal otomatis). | Web |
| 10 | Buat **APK** dari `pansa-android.zip` (isi `base_url`), coba di 1 HP, lalu **uji coba 1 kelas**. | PANDUAN-APK.md |

## Pengaturan yang sudah dioptimalkan (tidak perlu diubah)
- Denyut simpan ke server tiap **6 menit** → aman untuk 3–4 mapel/hari per kelas dalam kuota gratis.
- Siswa **login 10–15 menit sebelum mulai** dan menunggu di dashboard; ujian muncul otomatis sesuai **jadwal otomatis**.
- Maksimal **2 pemantau Live** per kelas; pemantau lain pakai mode Manual.
- Nonaktifkan/hapus jadwal lama yang sudah selesai.

## Jangan lupa
- **Jangan timpa `firebase-config.js`** saat memperbarui aplikasi nanti.
- Bila ada versi aturan baru, **Publish ulang `firestore.rules` di ketiga proyek**.
