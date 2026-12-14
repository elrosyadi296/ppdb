# Portal PPDB YAPIKA

Portal statis penerimaan peserta didik baru Tahun Ajaran 2027/2028 untuk RA, MI, MTs, dan MA YAPIKA. Formulir menggunakan Google Apps Script sebagai API dan Google Sheets untuk data pendaftar. Fitur unggah berkas sementara dinonaktifkan di semua jenjang.

## Struktur halaman

- `index.html`: portal utama.
- `ra.html`, `mi.html`, `mts.html`, `ma.html`: informasi per lembaga, cek pendaftar, dan tombol menuju formulir.
- `form-ra.html`, `form-mi.html`, `form-mts.html`, `form-ma.html`: formulir per lembaga.
- `js/schema-<lembaga>.js`: label, pilihan, aturan wajib/opsional, dan bagian kondisional tiap formulir.
- `js/config.js`: URL API, tahun ajaran, dan nomor kontak person.
- `js/lembaga.js` dan `js/form.js`: alur halaman lembaga dan formulir.
- `apps-script/Code.gs`: API pendaftaran, token akses, dan spreadsheet.
- `assets/`: logo, ikon, brosur, galeri, dan gambar pendukung.

## Menyiapkan backend

1. Buat Google Spreadsheet.
2. Buat proyek di [Google Apps Script](https://script.google.com/), lalu salin isi `apps-script/Code.gs`.
3. Ganti `SS_ID` dan empat tautan WhatsApp grup di `LEMBAGA`. Nilai `ISI_...` adalah placeholder dan harus diganti sebelum pendaftaran digunakan.
5. Deploy sebagai **Web app**, pilih **Execute as: Me** dan **Who has access: Anyone**. Salin URL `/exec`.
6. Masukkan URL API ke `API` di `js/config.js` menggunakan format encode yang sudah tersedia. Catatan di bagian atas file menjelaskan cara mengganti URL.
7. Isi nomor CP di `CFG.CP` dengan format `628...`.
8. Atur `buka: true` atau `false` per lembaga pada `LEMBAGA` di Apps Script.
9. Setelah mengubah Apps Script, buka **Deploy > Manage deployments > Edit > New version > Deploy**.

Jangan menaruh ID spreadsheet, ID folder, atau rahasia token di JavaScript frontend. `SECRET` dibuat otomatis dan disimpan pada Script Properties.

## Menerbitkan situs

Situs terdiri dari file HTML, CSS, JavaScript, dan aset statis; tidak memerlukan proses build. Terbitkan seluruh folder ini melalui GitHub Pages atau hosting statis lain, dengan `index.html` sebagai halaman awal. Untuk pengujian lokal, gunakan server HTTP lokal; jangan membuka formulir sebagai `file://` karena pemeriksaan API memerlukan koneksi jaringan.

## Formulir

- Formulir MTs mengikuti spesifikasi di `data yang diperlukan.txt` dan `rancangan-form-pendaftaran-mts-yapika.txt`.
- Skema RA, MI, dan MA saat ini masih formulir contoh awal; lengkapi `js/schema-ra.js`, `js/schema-mi.js`, dan `js/schema-ma.js` sebelum dipakai untuk pendaftaran resmi.
- Unggah berkas sementara dinonaktifkan di RA, MI, MTs, dan MA. Formulir tetap dapat dikirim tanpa lampiran; ikuti arahan panitia untuk penyerahan dokumen.
- Persetujuan wajib dicentang dan NIK harus berisi 16 angka; persyaratan ini dicek di browser dan diverifikasi lagi di server.
- Cek pendaftar menampilkan nama dan asal sekolah secara publik; jangan simpan informasi sensitif pada kedua kolom tersebut.
- Setelah data tersimpan, server membuat bukti pendaftaran PDF yang dapat diunduh. Nomor pada bukti memakai nomor unik yang dibuat server. Logo tiap jenjang diambil dari `assets/img/`; kop teks, label stempel, dan petugas per jenjang diatur pada `LEMBAGA` di `apps-script/Code.gs`. Area stempel dan tanda tangan masih berupa placeholder sampai aset resmi disediakan.

## Konten aset yang belum tersedia

- Brosur yang sudah ada berada di `assets/brosur/`.
- Aset biaya `assets/biaya/biaya-ra.pdf`, `biaya-mi.pdf`, `biaya-mts.pdf`, dan `biaya-ma.pdf` belum tersedia. Sampai rincian resmi disiapkan, halaman lembaga menampilkan pemberitahuan tanpa tautan unduhan yang rusak. Setelah PDF tersedia, tambahkan tautannya pada bagian pembiayaan halaman terkait.
- Aset gambar keperluan santri yang tersedia bernama `assets/img/keperluan-santri.webp`.

## Pengecekan sebelum dibuka

1. Pastikan ID, URL API, kontak, dan tautan WhatsApp telah diisi dengan benar.
2. Tes tombol daftar dari halaman lembaga; akses langsung ke halaman formulir seharusnya dialihkan jika tidak memiliki token aktif.
3. Tes kiriman tanpa lampiran dan pastikan data masuk ke spreadsheet.
4. Pastikan kiriman tanpa NIK 16 angka atau tanpa persetujuan ditolak server.
5. Pastikan nama dan asal sekolah pada cek pendaftar sesuai kolom `nama` dan `nama_asal`.
6. Hapus data uji dari spreadsheet dan Drive sebelum pendaftaran resmi.

Token gerbang hanya membatasi akses formulir biasa, bukan perlindungan terhadap spam otomatis. URL API publik karena situs ini statis; pantau data masuk dan gunakan mitigasi tambahan jika diperlukan.
