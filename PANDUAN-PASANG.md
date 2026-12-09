# Panduan Pasang – Asesmen Berbasis Online SMP Negeri 1 Pandak (PansaExam)

> **BARU: baca `PANDUAN-LENGKAP-DARI-AWAL.md` untuk panduan lengkap dari nol (3 Firebase, Jadwal, Paket A/B/C, Monitoring, kuota).** Dokumen ini adalah panduan lama + catatan tambahan.

Isi paket:

| Berkas | Fungsi |
|---|---|
| `index.html` | Laman siswa (login, token, mengerjakan, kumpul) |
| `guru.html` | Laman guru (paket soal, import soal, hasil, rilis nilai) |
| `admin.html` | Laman admin (semua paket, token, PIN, akun siswa/guru, hasil, reset, backup) |
| `firebase-config.js` | **Satu-satunya berkas yang wajib Anda edit** (isi konfigurasi Firebase) |
| `firestore.rules` | Aturan keamanan database (tempel di Firebase Console) |
| `fb.js`, `logic.js`, `panel.js`, `style.css` | Mesin aplikasi (jangan diubah) |
| `logo.png`, `favicon.png` | Logo sekolah |
| `templates/` | Template Excel/CSV/Word untuk siswa, guru, dan soal |

Aturan keamanan di berkas `firestore.rules` **menggantikan** Rules contoh pada dokumen panduan sebelumnya. Pakai yang ini.

---

## Langkah 1 – Buat proyek Firebase
1. Buka https://console.firebase.google.com, masuk dengan akun Google sekolah.
2. **Create a project** → nama `pansa-ujian` → Google Analytics boleh dimatikan → Create.
3. **Jangan** upgrade ke paket Blaze. Tetap paket **Spark (gratis)**.

## Langkah 2 – Daftarkan aplikasi web
1. Beranda proyek → ikon **`</>` (Web)** → nama aplikasi `pansa-ujian` → **jangan** centang Hosting → Register app.
2. Salin isi `firebaseConfig` yang tampil (apiKey, authDomain, projectId, dst).
3. Buka `firebase-config.js`, ganti semua teks `ISI_...` dengan nilai tersebut. Simpan.

## Langkah 3 – Aktifkan Authentication
1. **Build → Authentication → Get started**.
2. Tab **Sign-in method** → **Email/Password** → Enable → Save.

## Langkah 4 – Buat Firestore Database
1. **Build → Firestore Database → Create database**.
2. Pilih lokasi **asia-southeast2 (Jakarta)** (atau `asia-southeast1` Singapura). Lokasi tidak bisa diganti nanti.
3. Mode **Production mode** → Create.

## Langkah 5 – Pasang Rules
1. Firestore Database → tab **Rules**.
2. Hapus semua isi, tempel seluruh isi `firestore.rules`, klik **Publish**.

## Langkah 6 – Pasang situs di GitHub Pages (gratis, https)
1. Buat akun/masuk https://github.com → **New repository** → nama `ujian` → Public → Create.
2. **Add file → Upload files**: unggah semua berkas (kecuali `PANDUAN-PASANG.md` jika mau) dan folder `templates`. Commit.
3. **Settings → Pages** → Source: *Deploy from a branch* → Branch `main` / folder `/ (root)` → Save.
4. Tunggu 1–3 menit. Alamat situs: `https://smp1pandak.github.io/exam/`
   - Siswa: `.../exam/` (atau `index.html`), Guru: `.../exam/guru.html`, Admin: `.../exam/admin.html`

> `firebase-config.js` berisi apiKey. Itu memang boleh publik; keamanan ada pada Rules. Namun **jangan pernah mengunggah berkas backup kunci jawaban** ke GitHub.

## Langkah 7 – Izinkan domain GitHub di Firebase
Authentication → **Settings → Authorized domains → Add domain** → `smp1pandak.github.io`.
(Tanpa ini muncul pesan "Domain situs ini belum diizinkan".)

## Langkah 8 – Buat akun admin pertama (manual, sekali saja)
1. Authentication → tab **Users → Add user**: Email `admin@smp1pandak.sch.id`, Password pilihan Anda (min. 6 karakter) → Add. Salin **User UID**-nya.
2. Firestore Database → **Start collection** → ID koleksi `users` → Document ID = **UID tadi** → tambahkan field (tipe string):
   - `role` = `admin`
   - `nama` = `Administrator`
   - `username` = `admin`
   Perhatian: nama koleksi harus tepat **`users`** (pakai huruf s), dan nama field harus `role`, `nama`, `username` (bukan `users`).
3. Buka `admin.html` di situs Anda → ketik Username `admin` (atau email lengkap yang tadi Anda daftarkan) + password tadi.

## Langkah 9 – Isi data
1. Admin → **Peserta & Guru** → **Import Guru** dan **Import Siswa** (pakai template di folder `templates/`). Kolom USERNAME/PASSWORD boleh kosong (dibuat otomatis: siswa = NISN, password 6 karakter acak).
   - 672 akun memakan ±5–7 menit. **Biarkan halaman terbuka.** Jika terhenti, impor berkas yang sama lagi; akun yang sudah ada dilewati.
   - Unduh **Daftar Akun (CSV)** dan cetak/bagikan ke wali kelas.
2. Admin atau guru → **Paket Soal** → buat paket → **Kelola Soal** → input manual atau **Import** (Word `.docx`/`.doc`, Excel, CSV).
3. Admin menetapkan **Token** dan **PIN Keluar** (tombol Acak), lalu **mengaktifkan** paket.
4. Atur juga **Berlaku untuk kelas** (kosong = semua kelas; `7` = semua kelas 7; `7A`; `8A, B, C`) dan **Tombol Kumpulkan aktif saat sisa waktu ≤ N menit** (0 = kapan saja). Isian Kelas pada data siswa harus konsisten (mis. `7A`, `8B`). Pembatasan kelas bersifat penyaring tampilan; yang mengamankan ujian tetap token.

## Langkah 10 – Uji coba sebelum hari H
1. Buat satu paket uji (3 soal) dan satu akun siswa uji, kerjakan dari HP.
2. Cek: soal tampil, jawaban tersimpan, kumpul, PIN keluar, nilai muncul setelah admin/guru menekan **Rilis Nilai**.
3. Hapus data uji lewat **Reset** di menu Hasil.

## Hari ujian
- Bagikan token di ruang ujian pada jam mulai. Paket diaktifkan oleh admin sebelumnya.
- Siswa **mulai bersamaan** tidak masalah; sistem sudah dirancang ringan (1 unduhan soal per siswa, jawaban disimpan lokal dan dikirim ±5 menit sekali + saat kumpul).
- Jika sinyal putus, jawaban aman di perangkat dan terkirim otomatis saat sinyal kembali. Waktu dihitung dengan jam server, jadi mengganti jam HP tidak berpengaruh.
- Setelah selesai, siswa butuh **PIN Keluar** dari pengawas untuk kembali ke dashboard.
- **Sesudahnya:** guru/admin → Hasil → **Tampilkan/Muat Hasil** → (opsional) **Rilis Nilai** → **Export CSV**.

## Batas kuota gratis (penting) - DIPERBARUI
Lihat bagian 10 pada `PANDUAN-LENGKAP-DARI-AWAL.md` (tabel pemakaian terukur dan aturan hemat kuota). Ringkas: pengaturan bawaan `SIMPAN_TIAP_DETIK = 360` cukup untuk 3-4 mapel sehari per kelas (±224 siswa) dalam kuota gratis per proyek.

## Batasan yang perlu diketahui
- Rules **belum diuji** pada emulator Firebase (di sini tidak tersedia). Setelah Publish, lakukan Langkah 10 dan periksa tiap peran. Jika ada pesan "Akses ditolak", cek apakah Rules sudah di-Publish dan peran akun benar.
- Username bisa diganti oleh admin lewat tombol Edit (akun login lama dihapus, diganti yang baru). Syaratnya password awal masih tersimpan di sistem dan peserta belum punya data ujian (jika sudah, Reset dulu). Menghapus pengguna ikut menghapus akun loginnya bila password awal masih tersimpan.
- Ganti password dari panel admin hanya bisa jika password awal masih tersimpan.
- Nilai dihitung di browser guru/admin saat tombol Muat/Rilis diklik (tanpa Cloud Functions, karena Spark tidak mendukung).
- PIN Keluar dan token adalah pembatas praktis, bukan keamanan tingkat tinggi; PIN keluar terbaca oleh siswa yang paham alat pengembang browser.
- Beberapa jaringan sekolah memblokir koneksi Firebase; aplikasi otomatis beralih ke mode long-polling. Bila tetap gagal, coba data seluler.


## Melanjutkan ujian setelah HP mati / aplikasi ditutup
Siswa login lagi, menekan **Lanjutkan Ujian**, lalu memasukkan **token yang berlaku saat itu**. Jika token diganti pengawas, siswa harus memakai token baru. Jawaban lama dipulihkan. Waktu tetap berjalan sejak mulai. **Wajib:** tempel ulang isi `firestore.rules` terbaru di Firebase Console > Firestore > Rules, lalu Publish (ada aturan baru untuk memeriksa token saat lanjut).

## Paket Pendidikan Agama (per agama)
1. Isi **Agama** pada data siswa (menu Peserta & Guru > Edit), atau pada kolom `AGAMA` di file import siswa. Untuk siswa yang sudah terdaftar, pakai tombol **Isi Agama Massal** dengan file berisi kolom `USERNAME` (atau `NISN`) dan `AGAMA`.
2. Buat satu paket untuk tiap agama (mis. "PAI Kelas 7", "PAK Kelas 7", "Pend. Katolik Kelas 7"). Pada tiap paket isi **Berlaku untuk kelas** (mis. `7`) dan pilih **Khusus agama**.
3. Siswa hanya melihat paket umum dan paket agamanya sendiri. Siswa yang agamanya belum diisi tidak melihat paket khusus agama.
4. Tempel ulang isi `firestore.rules` terbaru dan Publish (guru boleh mengubah kolom agama paket).

## Profil admin
Klik kartu nama di sisi kiri bawah (di atas tombol Keluar) untuk mengganti nama dan password admin.

## Acak soal, pilihan, dan pernyataan
Pada form paket ada tiga pilihan terpisah: acak urutan soal, acak pilihan jawaban (PG dan PG kompleks), dan acak pernyataan (Benar/Salah). Jika dimatikan, urutannya sama seperti file soal. Urutan acak tiap siswa tetap sama saat halaman dibuka ulang. Pilihan yang memuat "semua jawaban di atas benar", "A dan B benar", dan sejenisnya tidak diacak. Tempel ulang `firestore.rules` terbaru.

## Unduh analisis soal dan PDF soal
- Menu Hasil: tombol **Export Analisis Soal CSV** (kunci, jumlah benar/salah/kosong, % ketuntasan, kategori, distribusi jawaban per nomor).
- Kelola Soal dan Preview: tombol **PDF Soal** (tanpa kunci, ada kolom nama) dan **PDF Soal + Kunci** (kunci di tiap soal dan rekap di halaman akhir). Jendela cetak terbuka otomatis; pilih **Simpan sebagai PDF**. Izinkan pop-up untuk situs ini bila diblokir. Berlaku untuk admin dan guru.

## Jadwal aktif otomatis paket (admin)
Di form paket, isi **Aktif mulai** dan **Aktif sampai** (tanggal dan jam). Paket otomatis tampil untuk siswa mulai jam itu dan tertutup setelah jam selesai, tanpa klik aktifkan. Tombol aktifkan manual tetap ada dan mengabaikan jadwal. Mengklik Nonaktif saat paket aktif karena jadwal akan menghapus jadwalnya (setelah konfirmasi). Siswa yang sudah mulai boleh menyelesaikan sisa waktunya. Pembuatan sesi diperiksa memakai jam server di aturan Firestore, jadi jam HP siswa yang salah tidak bisa membuka paket di luar jadwal. **Tempel ulang `firestore.rules` terbaru dan Publish.**

## Kop PDF soal
Kop sekolah memakai gambar `kop.png` (di folder yang sama dengan index.html). Ganti berkas itu dengan gambar kop beresolusi lebih tinggi bila ada (lebar sekitar 1500 px). Teks judul ("ASESMEN SUMATIF AKHIR SEMESTER (ASAS)") ada di bagian atas `panel.js` pada konstanta `JUDUL_NASKAH` dan `SINGKATAN_NASKAH`. Semester (I/II) dan Tahun Ajaran dihitung otomatis dari tanggal mulai jadwal (Juli-Desember = semester I). Mata pelajaran, kelas, hari/tanggal, dan alokasi waktu diambil dari pengaturan paket.

## Gambar pada pilihan jawaban dan pernyataan
- Di form soal, tiap opsi (PG dan PG kompleks) punya kolom **URL gambar opsi**, dan tiap pernyataan Benar/Salah punya kolom **URL gambar pernyataan**. Teks boleh dikosongkan bila opsi hanya berisi gambar, atau diisi keduanya.
- Import CSV/Excel: kolom opsional `GambarA_P1`, `GambarB_P2`, `GambarC_P3`, `GambarD`, `GambarE` (A-E untuk PG, P1-P3 untuk pernyataan). Import Word: baris `GAMBAR_A: https://...` (A-E) atau `GAMBAR_P1: https://...` (P1-P3). Unduh ulang template terbaru.
- Gambar tampil di layar siswa, daftar soal, preview, dan PDF soal. Tidak ada perubahan aturan Firestore.

## Generate password dan cetak kartu login (admin)
- Menu Peserta & Guru: centang peserta/guru di kolom paling kiri (kotak di judul kolom memilih semua hasil pencarian, mis. cari "7A" lalu centang semua).
- **🎲 Generate Password**: membuat password acak baru untuk yang dicentang (6 karakter siswa, 8 karakter guru, tanpa huruf/angka yang mirip). Cocok dilakukan per kelas. Password lama tidak berlaku lagi. Pada form tambah/edit ada tombol **🎲 Acak** untuk satu akun.
- **🪪 Cetak Kartu Login**: kartu 8,5 x 5,5 cm (landscape), 10 kartu per lembar A4 (kop logo + SMP Negeri 1 Pandak, "KARTU LOGIN", lalu nama, kelas/mapel, username, password). Jika tidak ada yang dicentang, yang dicetak adalah semua hasil pencarian. Pada jendela cetak atur Skala 100% dan matikan "Header dan footer".
- Password hanya bisa ditampilkan/dicetak untuk akun yang password awalnya tersimpan di data pengguna.

## Filter kelas dan hapus massal
Di tab peserta ada pilihan **kelas** di sebelah kolom pencarian. Pilih kelas lalu centang kotak di judul kolom untuk memilih seluruh siswa kelas itu. **🗑️ Hapus Terpilih** menghapus semua yang dicentang (harus mengetik HAPUS untuk konfirmasi). Data hasil ujian yang sudah ada tidak ikut terhapus; gunakan Reset pada menu Hasil bila perlu.

## Impor akun banyak (660 siswa): batas Firebase
Firebase hanya mengizinkan sekitar 100 pembuatan akun per jam dari satu koneksi internet (batas bawaan, tidak bisa diubah di paket gratis). Setelah 100 akun, aplikasi menunggu otomatis (hitung mundur) lalu lanjut sendiri, tanpa menandai gagal.
Cara tercepat: setelah 100 akun, pindah ke koneksi lain (hotspot HP) lalu klik "Coba lagi sekarang". Tiap koneksi memberi jatah 100 akun. Bisa juga dihentikan dan dilanjutkan nanti: impor berkas yang sama, akun yang sudah ada otomatis dilewati.

## Perbesar gambar saat ujian
Ketuk gambar soal/opsi/pernyataan untuk membuka tampilan layar penuh dengan tombol + / − / 1x / ✕, cubit dua jari (HP) atau Ctrl+scroll (PC), dan geser untuk melihat bagian lain. Berlaku di browser dan APK; APK tidak perlu diperbarui.

## Tabel di dalam soal
Di kolom teks soal (atau opsi/pernyataan), tulis tabel dengan baris yang diawali dan diakhiri tanda `|`:
```
| Kelas | Nilai |
|---|---|
| 7A | 80 |
| 7B | 75 |
```
Baris `|---|---|` menandai judul kolom (boleh dihilangkan). Rumus boleh di dalam sel. Tombol "▦ Tabel" di editor soal menyisipkan templatnya. Tampil di layar siswa, pratinjau, dan PDF. Untuk impor Word/Excel/CSV, tulis tabel dengan format yang sama di dalam kolom teks soal.


# PANDUAN VERSI BARU: 3 Firebase, Jadwal Ujian, Paket A/B/C, Monitoring

## 1. Siapkan 3 proyek Firebase (kelas 7, 8, 9)
Untuk TIAP proyek (ulangi 3 kali):
1. Firebase Console > Add project (paket Spark gratis), mis. `pansa-kelas7`.
2. Build > Authentication > Get started > Sign-in method > aktifkan **Email/Password**.
3. Authentication > Settings > Authorized domains > tambahkan domain GitHub Pages Anda (mis. `namaanda.github.io`).
4. Build > Firestore Database > Create database (lokasi asia-southeast2/Jakarta), mode production.
5. Firestore > Rules > tempel isi `firestore.rules` > **Publish**. (Isinya sama untuk ketiga proyek.)
6. Project settings > Your apps > tambah aplikasi Web > salin `firebaseConfig`.
7. Buat akun admin pertama: Authentication > Users > Add user, email `admin@smp1pandak.sch.id` + password. Salin **User UID**-nya, lalu Firestore > Start collection `users` > Document ID = UID tadi, isi field: `role` = `admin`, `nama` = `Administrator`, `username` = `admin`.

Lalu buka `firebase-config.js` dan isi tiga blok `KONFIG_KELAS` (7, 8, 9) dengan config masing-masing. **Berkas ini jangan ditimpa saat memperbarui aplikasi.**

## 2. Alur pengguna
Buka alamat web (atau APK) > pilih **Kelas 7/8/9** > login. Pilihan diingat; tombol "Ganti kelas" ada di halaman login. Guru dan admin sama: pilih kelas dulu. Guru yang mengajar di beberapa kelas butuh akun di tiap proyek. Alamat langsung: `admin.html?k=9`, `guru.html?k=8`, `index.html?k=7`.

## 3. Paket Soal vs Jadwal Ujian
- **Paket Soal**: hanya menulis/import/edit soal (admin dan guru). Satu paket = satu naskah, misal "Matematika 9 Paket A".
- **Jadwal Ujian** (hanya admin): memasang 1 sampai 5 paket (A-E) menjadi satu ujian, lalu mengatur kelas, agama, durasi, jadwal mulai/selesai, aktifkan manual, token, PIN keluar, batas pelanggaran, acak soal/pilihan, dan wajib aplikasi.
- Satu paket soal hanya bisa dipakai di satu jadwal. Menghapus jadwal melepas paket (soal dan hasil tetap ada).
- Hasil, analisis, dan reset tetap dilihat per paket (menu Hasil memilih "Nama Ujian - Paket A").

## 4. Pembagian Paket A/B/C
- **Acak**: tiap siswa mendapat satu paket secara acak, tetap sama bila login ulang. Jumlah per paket kira-kira (tidak persis) sama.
- **Berurutan menurut Nomor Absen**: absen 1=A, 2=B, 3=C, 4=A, dst. Isi Nomor Absen di data siswa (modal edit, kolom ABSEN pada impor, atau Isi Agama/Absen Massal). Siswa tanpa nomor absen dibagi acak.
- Siswa hanya melihat satu kartu ujian dengan label "Paket X". Siswa yang sudah mulai tetap di paketnya.

## 5. Monitoring Ujian (admin)
Menu **Monitoring Ujian** > pilih jadwal: status tiap peserta **Belum mulai / Mengerjakan / Terputus / Selesai**, progres jawaban, jumlah dan catatan **pelanggaran**, serta waktu terakhir aktif. Klik kotak ringkasan atau pakai filter. "Terputus" berarti tidak ada kabar dari perangkat lebih dari 2 x `SIMPAN_TIAP_DETIK` + 1 menit (default 9 menit): baterai habis, internet putus, atau aplikasi ditutup. Mode **Live** otomatis memperbarui; **Manual** memakai tombol Muat Ulang untuk menghemat kuota.

## 6. Pembaruan dari versi sebelumnya
Data lama (paket yang pengaturannya ada di dalam paket) tetap bisa dikerjakan, tetapi paket lama itu tidak punya jadwal. Untuk proyek baru tidak ada yang perlu dimigrasi. Aturan Firestore berubah (koleksi `jadwal` dan field `pelCatatan`): **tempel ulang dan Publish** di ketiga proyek.
