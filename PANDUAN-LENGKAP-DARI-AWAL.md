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

# PANDUAN LENGKAP DARI AWAL – Asesmen Online SMP Negeri 1 Pandak (3 Kelas, 3 Firebase)

Panduan ini untuk pemula dan mengurutkan semuanya dari nol sampai siap ujian. Kerjakan berurutan. Perkiraan waktu persiapan pertama kali: **3–5 jam** (sebagian besar menunggu pembuatan akun siswa).

---

## 0. Gambaran sistem

```
Siswa/Guru/Admin  →  alamat web (GitHub Pages)  →  pilih Kelas 7 / 8 / 9  →  login
                                                      │
                          ┌───────────────────────────┼───────────────────────────┐
                    Firebase Kelas 7            Firebase Kelas 8            Firebase Kelas 9
                  (akun, soal, hasil)         (akun, soal, hasil)         (akun, soal, hasil)
```

- **GitHub Pages** = tempat "menaruh" aplikasi web (gratis). Satu alamat untuk semua kelas.
- **Firebase** = database + login. Dibuat **3 proyek** (satu per kelas) supaya kuota gratis tiap kelas terpisah.
- **APK Android** = pembungkus yang membuka alamat web yang sama dengan fitur kunci layar (anti-curang).

### Yang perlu disiapkan
| Kebutuhan | Keterangan |
|---|---|
| Akun Google | Untuk Firebase (disarankan akun sekolah yang tidak ganti-ganti) |
| Akun GitHub | Gratis, https://github.com |
| Laptop/PC dengan Chrome | Untuk memasang dan mengelola |
| Internet sekolah yang kuat | Lihat bagian 11 (ini penentu kelancaran, bukan server) |
| HP Android siswa | Untuk APK (iPhone tidak bisa memakai APK; iPhone memakai browser dengan fitur layar penuh yang terbatas) |
| Data siswa | Nama, kelas, agama, nomor absen, (NISN) dalam Excel |
| Kartu/Printer | Opsional, untuk mencetak kartu login |

### Isi file zip `pansa-ujian.zip`
| Berkas | Fungsi | Diedit? |
|---|---|---|
| `index.html` | Halaman siswa | Tidak |
| `guru.html` | Halaman guru | Tidak |
| `admin.html` | Halaman admin | Tidak |
| `pilih-kelas.html`, `kelas.js` | Pemilih kelas 7/8/9 | Tidak |
| `jadwal.js`, `panel.js`, `logic.js`, `fb.js`, `style.css` | Mesin aplikasi | Tidak |
| **`firebase-config.js`** | **Isi 3 konfigurasi Firebase** | **YA (wajib)** |
| `firestore.rules` | Aturan keamanan database | Tempel ke Firebase |
| `logo.png`, `kop.png`, `favicon.png` | Logo dan kop sekolah | Boleh diganti |
| `templates/` | Contoh file impor siswa, guru, soal | Dipakai |

---

## 1. Buat akun GitHub dan unggah aplikasi

1. Masuk https://github.com → klik **+** (kanan atas) → **New repository**.
2. **Repository name:** `exam` (pemilik: `smp1pandak`, hasilnya https://github.com/smp1pandak/exam.git) → pilih **Public** → **Create repository**.
3. Di komputer, **ekstrak** `pansa-ujian.zip`.
4. Di halaman repository klik **uploading an existing file** (atau **Add file → Upload files**).
5. Buka folder hasil ekstrak (yang berisi `index.html`), **pilih semua isinya** (termasuk folder `templates`), seret ke halaman GitHub. Tunggu semua terunggah (folder `templates` ikut).
   - Pastikan `index.html` berada **langsung di dalam repository**, bukan di dalam subfolder.
6. Isi kotak "Commit changes" lalu klik **Commit changes**.
7. **Settings → Pages** → *Source:* **Deploy from a branch** → *Branch:* `main`, folder `/ (root)` → **Save**.
8. Tunggu 1–3 menit. Alamat situs Anda: `https://smp1pandak.github.io/exam/`
   - Siswa: alamat tersebut. Guru: tambah `guru.html`. Admin: tambah `admin.html`.
9. Buka alamat itu di Chrome. Anda akan melihat halaman **Pilih Kelas**. (Belum bisa login, karena Firebase belum diisi.)

> **Catatan:** `firebase-config.js` berisi apiKey. Itu memang boleh publik; keamanan ada pada aturan database. Jangan pernah mengunggah file cadangan kunci jawaban ke GitHub.

---

## 2. Buat 3 proyek Firebase (ulangi bagian ini 3 kali: Kelas 7, 8, 9)

Contoh nama: `pansa-kelas7`, `pansa-kelas8`, `pansa-kelas9`. **Kerjakan satu proyek sampai selesai (2.1–2.7), baru proyek berikutnya.** Catat konfigurasinya di Notepad.

### 2.1 Buat proyek
1. https://console.firebase.google.com → **Create a project** (atau Add project).
2. Nama: `pansa-kelas7` → Continue → Google Analytics **matikan** → Create project.
3. **Jangan upgrade ke paket Blaze.** Tetap **Spark (gratis)**. (Lihat bagian 10 bila ingin Blaze.)

### 2.2 Daftarkan aplikasi web
1. Beranda proyek → ikon **`</>` (Web)**.
2. Nama: `pansa-kelas7` → **jangan** centang Firebase Hosting → **Register app**.
3. Akan tampil blok `const firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", messagingSenderId: "...", appId: "..." };` → **salin** ke Notepad (tandai "KELAS 7").

### 2.3 Aktifkan login
**Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save.**

### 2.4 Buat database
**Build → Firestore Database → Create database** → lokasi **asia-southeast2 (Jakarta)** (tidak bisa diubah nanti) → **Production mode** → Create.

### 2.5 Pasang aturan keamanan
1. Firestore Database → tab **Rules**.
2. Hapus semua isi, buka `firestore.rules` dari zip (Notepad), **salin seluruhnya**, tempel → **Publish**.
3. Aturan ini **sama untuk ketiga proyek**, dan harus dipasang ulang bila saya memberi versi baru.

### 2.6 Izinkan domain GitHub
Authentication → **Settings → Authorized domains → Add domain** → `smp1pandak.github.io` (tanpa `https://` dan tanpa `/ujian`).

### 2.7 Buat akun admin pertama (manual, sekali per proyek)
1. Authentication → tab **Users → Add user**: Email `admin@smp1pandak.sch.id`, Password pilihan Anda (minimal 6 karakter) → Add user. **Salin User UID** (deretan huruf-angka panjang di kolom UID).
2. Firestore Database → **Start collection** → Collection ID: `users` → Next.
3. **Document ID:** tempel **UID tadi** (jangan Auto-ID).
4. Tambahkan 3 field bertipe *string*: `role` = `admin`, `nama` = `Administrator`, `username` = `admin` → **Save**.

> Ulangi 2.1–2.7 untuk **Kelas 8** dan **Kelas 9**. Password admin tiap proyek boleh sama atau berbeda; catat dengan aman.

---

## 3. Isi `firebase-config.js` (3 konfigurasi)

1. Di GitHub buka repository `exam` → klik berkas **`firebase-config.js`** → ikon **pensil (Edit)**.
2. Di bagian `KONFIG_KELAS`, ganti semua teks `ISI_...` pada blok `7`, `8`, `9` dengan nilai dari catatan Notepad masing-masing (tanda kutip tetap). Contoh blok kelas 7:
   ```js
   7: {
     apiKey: "AIzaSy...",
     authDomain: "pansa-kelas7.firebaseapp.com",
     projectId: "pansa-kelas7",
     storageBucket: "pansa-kelas7.firebasestorage.app",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abcdef"
   },
   ```
3. **Commit changes**. Tunggu 1–2 menit, lalu buka `https://smp1pandak.github.io/exam/admin.html` dengan **Ctrl+Shift+R**.
4. Pilih **Kelas 7** → login `admin` + password → harus masuk ke Panel Administrator (tertulis "Kelas 7" di bawah judul). Ulangi untuk Kelas 8 dan 9 (tombol **Ganti kelas** di halaman login).
   - Jika muncul "Konfigurasi Firebase belum diisi", ada teks `ISI_...` yang tertinggal.

> **Penting:** saat memperbarui aplikasi nanti, **jangan unggah/timpa `firebase-config.js`** (isinya sudah milik Anda). Unggah file lain saja.

---

## 4. Buat akun siswa dan guru (di tiap kelas)

Dikerjakan di **Panel Admin tiap kelas** → menu **Peserta & Guru**. Siswa kelas 7 hanya didaftarkan di proyek Kelas 7, dst.

### 4.1 Siapkan file Excel siswa
Pakai `templates/template_siswa.xlsx` atau `.csv`. Kolom:
| Kolom | Isi | Wajib |
|---|---|---|
| NAMA | Nama lengkap | Ya |
| NISN | Nomor induk | Tidak |
| KELAS | Misal `9A`, `9B` (**penulisan harus sama dengan yang dipakai di Jadwal**) | Ya |
| ABSEN | Nomor absen (untuk Paket A/B/C berurutan) | Disarankan |
| AGAMA | Islam / Kristen / Katolik / Hindu / Buddha / Konghucu | Untuk mapel agama |
| USERNAME | Kosongkan = otomatis dari NISN/nama | Tidak |
| PASSWORD | Kosongkan = acak otomatis | Tidak |

### 4.2 Impor akun
1. Peserta & Guru → tab **Siswa** → **Import Siswa** → pilih file → periksa pratinjau → **Buat Akun**.
2. **Batas Firebase:** hanya sekitar **100 pembuatan akun per jam dari satu koneksi internet**. Untuk ±224 siswa per kelas:
   - Setelah 100 akun, proses **menunggu otomatis**. Agar cepat: pindahkan laptop ke **hotspot HP** lalu klik **Coba lagi sekarang**; tiap koneksi memberi jatah 100 akun lagi.
   - Boleh dihentikan dan dilanjutkan nanti: impor berkas yang sama, akun yang sudah ada dilewati.
   - **Kerjakan beberapa hari sebelum ujian**, jangan hari-H.
3. Klik **Unduh Daftar Akun Hasil Impor** untuk menyimpan daftar username/password.

### 4.3 Akun guru
Tab **Guru** → **Import Guru** (template tersedia) atau **+ Tambah**. Guru yang mengajar di beberapa kelas perlu didaftarkan di proyek tiap kelas itu.

### 4.4 Kartu login
Pilih siswa (centang) → **Cetak Kartu Login** → cetak dengan **Skala 100%** dan "Header dan footer" dimatikan (10 kartu per lembar A4, 8,5 × 5,5 cm).
Tombol **Generate Password** membuat password acak bagi yang dipilih.

### 4.5 Nomor absen dan agama yang terlewat
Tombol **Isi Agama/Absen Massal** mengisi/ubah agama dan/atau nomor absen dari file berisi USERNAME (atau NISN) dan kolom AGAMA/ABSEN.

---

## 5. Membuat Paket Soal (guru atau admin)

Menu **Paket Soal** hanya untuk soal. Satu paket = satu naskah, misal "Matematika 9 – Paket A".

1. **+ Buat Paket Soal** → isi **Judul** (misal "MTK 9 Paket A") dan **Mata Pelajaran** → Simpan.
2. Klik **Kelola Soal** → pilih cara:
   - **Input manual**: tombol tambah soal. Jenis: Pilihan Ganda, PG Kompleks, Benar/Salah per pernyataan, Isian. Rumus matematika memakai tombol di editor (misal pecahan, akar). 
   - **Import** dari CSV/Excel/Word memakai template di `templates/`.
3. **Gambar:** isi kolom URL gambar pada soal/opsi/pernyataan. **Saran:** simpan gambar di repository GitHub Anda (folder `gambar/`) lalu pakai alamat `https://smp1pandak.github.io/exam/gambar/nama.png`. Jangan pakai tautan Google Drive (sering gagal dimuat bila banyak siswa).
4. **Tabel di soal:** tekan tombol **▦ Tabel**, lalu ganti isinya. Baris diawali dan diakhiri tanda `|`.
5. Untuk **Paket A/B/C**: buat 3 paket terpisah (A, B, C), masing-masing berisi naskahnya. (Naskah B bisa dibuat dengan import ulang lalu ubah urutan/angka.)
6. Cek tampilan lewat **Preview** (guru) atau **PDF Soal** / **PDF Soal + Kunci** (admin/guru).

---

## 6. Membuat Jadwal Ujian (khusus admin)

Menu **Jadwal Ujian** → **+ Buat Jadwal Ujian**:

| Isian | Penjelasan |
|---|---|
| Nama Ujian | Tampil ke siswa, misal "ASAS Matematika Kelas IX" |
| Mata Pelajaran, Durasi | Menit |
| Paket soal yang dipakai | Pilih Paket A, B, C… (isi satu saja bila tidak ada paket) |
| Cara membagi paket | **Acak** (tetap untuk tiap siswa) atau **Berurutan menurut nomor absen** (1=A, 2=B, 3=C, 4=A…) |
| Token, PIN Keluar | Tombol Acak membuat otomatis. PIN dipakai pengawas untuk keluar dari kunci layar setelah selesai |
| Berlaku untuk kelas | Kosong = semua kelas di proyek ini. Contoh `9` (semua kelas 9), `9A`, atau `9A, 9B` |
| Khusus agama | Untuk mapel agama, pilih agama yang bersangkutan (buat jadwal terpisah per agama) |
| Kumpulkan aktif saat sisa waktu ≤ | 0 = bebas |
| Batas pelanggaran | Mencapai batas = otomatis terkumpul. 0 = hanya dicatat |
| Wajib aplikasi Android | Siswa tidak bisa mengerjakan lewat browser |
| Acak soal/pilihan/pernyataan | Centang sesuai kebutuhan |
| Jadwal aktif otomatis | Tanggal-jam mulai dan selesai; ujian tampil dan tertutup sendiri |
| Aktifkan sekarang secara manual | Mengabaikan jadwal |

Tombol di tabel Jadwal: **Aktif/Nonaktif** (status), **🔄 Rilis** (token baru), **🔑** (ubah PIN), **📡 Monitor**, **Edit**, **Hapus**.

**Satu hari 2–3 mapel:** buat **satu jadwal per mapel** dengan jam masing-masing (misal 07.30–09.30 dan 10.00–11.30). Dengan "Jadwal aktif otomatis", Anda tidak perlu mengaktifkan manual. Token boleh dibagikan per mapel saat pengawas siap.

---

## 7. Hari ujian: alur untuk siswa

1. Siswa buka **APK** (atau alamat web) → pilih **Kelas** → login (username + password dari kartu).
2. Dashboard menampilkan ujian yang aktif. Siswa menunggu di dashboard (**login 10–15 menit sebelum mulai** agar tidak menumpuk).
3. Pengawas membacakan **token**. Siswa tekan **Mulai Kerjakan**, isi token, (di APK) sematkan layar → soal tampil.
4. Selesai → **Kumpulkan** → PIN keluar dari pengawas membuka kunci layar (di APK).
5. Mapel berikutnya: ulangi dengan token baru.

**Bila HP siswa mati/aplikasi tertutup:** buka lagi → login → di dashboard klik **Lanjutkan Ujian** → masukkan **token yang berlaku** → jawaban yang sudah tersimpan kembali; sisa waktu tetap berjalan.

---

## 8. Hari ujian: alur untuk pengawas/admin

1. Buka **Monitoring Ujian** → pilih jadwal → mode **Live**.
   - Status: Belum mulai / Mengerjakan / **Terputus** (tidak ada kabar > ±9 menit) / Selesai.
   - Kolom **Pelanggaran** menampilkan jumlah dan catatan (pindah tab, keluar layar penuh, dll.).
   - Klik kotak ringkasan untuk memfilter.
2. Siswa bermasalah: **Hasil, Analisis & Reset** → pilih ujian → **Reset Peserta** (siswa bisa mengulang dari awal) bila diperlukan.
3. Setelah selesai: **Hasil, Analisis & Reset** → lihat nilai, **Export Nilai CSV**, **Export Analisis Soal CSV**, rilis nilai ke siswa.
4. **Backup & Kuota** → unduh cadangan secara berkala (jangan unggah cadangan ke GitHub).

> Hasil dan analisis dipisah per paket (A/B/C). Pilih "Nama Ujian – Paket X" pada daftar.

---

## 9. Pasang APK Android

APK tidak perlu diubah untuk fitur baru. Cara membuatnya ada di **`PANDUAN-APK.md`** (paket `pansa-android.zip`). Ringkas:
1. Ekstrak `pansa-android.zip` → edit `app/src/main/res/values/strings.xml`: ganti `base_url` menjadi `https://smp1pandak.github.io/exam/` (harus https dan diakhiri `/`).
2. Buat repository GitHub baru (misal `exam-apk`), unggah semua isi, tunggu proses **Actions** selesai, unduh `.apk` dari bagian Artifacts.
3. Bagikan file APK ke HP siswa (izinkan "pasang dari sumber tidak dikenal").
4. Coba dulu di **satu HP** sebelum hari ujian: login, pilih kelas, mulai ujian percobaan, sematkan layar.

Hanya perlu membuat APK baru bila alamat web berubah.

---

## 10. Apakah kuat untuk 672 siswa? Kuota gratis dan cara menjaganya

### 10.1 Kuota harian paket gratis (Spark), **per proyek Firebase**
| | Batas | Pembaruan |
|---|---|---|
| Tulis dokumen | 20.000 / hari | Reset sekitar 14.00–15.00 WIB |
| Baca dokumen | 50.000 / hari | idem |
| Penyimpanan | 1 GB | – |

Jika kuota habis, **operasi baru ditolak sampai reset** (tidak ada tagihan di paket gratis). Siswa yang sedang mengerjakan tidak kehilangan jawaban (tersimpan di perangkat), tetapi siswa yang belum mulai tidak bisa masuk.

### 10.2 Pemakaian per kelas (≈ 224 siswa) dengan pengaturan bawaan
Pengaturan bawaan sudah dioptimalkan: `SIMPAN_TIAP_DETIK = 360` (denyut tiap 6 menit), daftar ujian di dashboard disimpan sementara 90 detik, jadwal yang sudah lewat otomatis dilepas dari daftar, dan Monitoring Live otomatis jeda bila tabnya tidak dilihat 10 menit.

**Hasil uji simulasi satu siswa** (12 paket aktif di dashboard, login sampai kumpul):
| Durasi ujian | Tulis ke server | Baca dari server |
|---|---|---|
| 60 menit | 13 | 24 |
| 90 menit | 17 | 24 |
| 120 menit | 23 | 24 |

**Per kelas, per hari (× 224 siswa):**
| Skenario sehari | Tulis (batas 20.000) | Baca siswa (batas 50.000) |
|---|---|---|
| 2 mapel (120 + 90 menit) | ≈ 9.000 (45%) | ≈ 10.000 |
| 3 mapel @ 90 menit | ≈ 11.400 (57%) | ≈ 14.000 |
| 3 mapel @ 120 menit | ≈ 15.500 (78%) | ≈ 14.000 |
| 4 mapel @ 90 menit | ≈ 15.200 (76%) | ≈ 18.000 |

**Monitoring Live** menambah bacaan: ±4.000 per mapel 90 menit per pemantau (224 awal + tiap perubahan data). Untuk 3 mapel sehari: ±12.000 per pemantau. **Maksimal 2 pemantau Live per kelas**; pemantau lain pakai mode Manual atau tutup halamannya. Dengan 2 pemantau Live, 3 mapel: total baca ≈ 14.000 + 24.000 = 38.000 (dari 50.000).

**Aturan agar tetap aman:**
1. Biarkan `SIMPAN_TIAP_DETIK = 360`. Jangan kurang dari 240.
2. Maksimal 4 mapel per hari per kelas dan maksimal 2 pemantau Live per kelas.
3. Pakai **Jadwal aktif otomatis** (tanggal-jam) agar siswa tidak perlu "Muat Ulang Paket" berkali-kali. Aktivasi manual membuat siswa menekan tombol Muat Ulang (1 muat = ±12–20 bacaan).
4. Nonaktifkan jadwal manual yang sudah selesai, dan hapus jadwal lama yang tidak diperlukan (tiap jadwal aktif dibaca oleh setiap siswa tiap kali dashboard dimuat).
5. Batasi **Hasil → Muat** dan **Peserta & Guru** saat ujian berlangsung (masing-masing membaca ratusan dokumen).
6. Jangan membuka Monitoring di banyak tab/perangkat sekaligus.

Konsekuensi `360`: status **Terputus** baru muncul setelah ±13 menit tanpa kabar. Jawaban tetap aman di perangkat siswa.

> Angka di atas berasal dari simulasi alur satu siswa dikalikan jumlah siswa; **belum diuji beban dengan Firebase asli dan ratusan HP**. Lakukan uji coba satu kelas dan lihat **Firestore → Usage** sebelum hari-H.

### 10.3 Bila ingin tanpa pusing kuota: paket Blaze
Paket Blaze (bayar sesuai pakai, butuh kartu pembayaran) tetap memberi kuota gratis yang sama, dan **kelebihannya ditagih sangat murah** (untuk volume sekolah ini perkiraan kurang dari beberapa ribu rupiah per hari). Jika dipakai: pasang **Budget alert** di Google Cloud Billing agar ada peringatan. Ini keputusan pihak sekolah.

### 10.4 Apakah lancar / tidak lemot?
- **Server:** Firebase mampu melayani ratusan perangkat bersamaan. Aplikasi tidak melakukan polling terus-menerus; tiap siswa hanya menulis sekali tiap beberapa menit. Beban per detik kecil (±1 tulisan/detik per kelas).
- **Penghambat nyata ada di jaringan sekolah.** Satu access point wifi umumnya nyaman untuk 30–50 perangkat. 672 HP sekaligus butuh wifi di tiap ruang kelas yang memadai. Jadwalkan ujian per ruang/kelas bila wifi terbatas.
- **Login serentak:** minta siswa login 10–15 menit sebelum mulai. Banyak percobaan login gagal dari satu jaringan bisa memicu pembatasan sementara Firebase ("terlalu banyak percobaan"); tunggu beberapa menit.
- **Ukuran halaman:** sekitar 0,6 MB sekali muat (ditambah rumus KaTeX dari internet; pastikan jaringan sekolah tidak memblokir `cdn.jsdelivr.net`). Gambar soal: simpan di GitHub Pages sendiri, ukuran kecil (< 200 KB).
- **Kegagalan pengiriman:** jawaban disimpan di HP lebih dulu, lalu dikirim saat jaringan ada; pada akhir ujian terkumpul otomatis.

---

## 11. Daftar periksa

### H-7 sampai H-3
- [ ] Bagian 1–3 selesai, admin bisa login di 3 kelas.
- [ ] Akun siswa dan guru dibuat (ingat batas 100 akun/jam; pakai hotspot).
- [ ] Kartu login dicetak dan dibagikan.
- [ ] Paket soal diinput, **PDF Soal + Kunci** diperiksa guru.
- [ ] APK dibuat dan dicoba di 1 HP.

### H-1
- [ ] Jadwal Ujian dibuat untuk tiap mapel (kelas, agama, durasi, paket, token, PIN).
- [ ] **Uji coba satu kelas** (sebagian siswa) dan periksa Firestore → Usage.
- [ ] `SIMPAN_TIAP_DETIK` tetap 360 (lihat 10.2); maksimal 2 pemantau Live per kelas.
- [ ] Aturan Firestore terpasang di 3 proyek (versi terbaru).

### Hari-H
- [ ] Siswa login 10–15 menit sebelum mulai.
- [ ] Monitoring dibuka oleh 1 pengawas utama per kelas (Live).
- [ ] Token dibagikan tepat jam mulai; PIN keluar disimpan pengawas.
- [ ] Setelah mapel terakhir: rilis nilai, export, dan **backup**.

---

## 12. Masalah yang sering muncul

| Gejala | Penyebab / solusi |
|---|---|
| Halaman Pilih Kelas terus muncul | Penyimpanan browser diblokir. Gunakan Chrome biasa (bukan mode samaran) |
| "Konfigurasi Firebase belum diisi" | Masih ada teks `ISI_...` di `firebase-config.js` |
| "Domain situs ini belum diizinkan" | Tambahkan domain GitHub di Authentication → Authorized domains (2.6) |
| Login gagal "username/password salah" | Siswa memilih kelas yang salah (ketuk **Ganti kelas**), atau akun belum dibuat di proyek kelas itu |
| `auth/too-many-requests` saat impor | Batas 100 akun/jam; pindah koneksi atau tunggu (lihat 4.2) |
| Ujian tidak tampil di dashboard siswa | Jadwal belum aktif, kelas/agama siswa tidak cocok dengan target jadwal, atau paket belum punya soal |
| "Permission denied" | Aturan Firestore belum dipublikasikan di proyek itu |
| Perubahan tidak tampil | Tekan Ctrl+Shift+R; di APK tutup paksa lalu buka lagi |
| Kuota habis | Tunggu reset ±14.00–15.00 WIB, atau gunakan Blaze (10.3) |

---

## 13. Keterbatasan yang jujur
- Kode aplikasi diuji dengan simulasi, **belum diuji beban dengan Firebase asli dan ratusan HP**. Lakukan uji coba satu kelas dahulu.
- Pembatasan kelas/agama di dashboard dilakukan di sisi siswa; pengaman utamanya adalah **token**.
- Kunci layar APK bukan mode kiosk penuh; pengawas tetap diperlukan.
- iPhone tidak mendukung APK.
- Paket A/B/C: pembagian acak tidak menjamin jumlah sama persis. Satu paket soal hanya bisa dipakai di satu jadwal; soal harus diimpor ke tiap proyek kelas yang membutuhkannya.
