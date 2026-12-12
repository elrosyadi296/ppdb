/* Pengaturan bersama untuk semua halaman.
   - API di-encode (bukan enkripsi, hanya agar tidak terbaca sekilas). Untuk mengganti URL API baru, jalankan di console browser:
       btoa('URL_BARU'.split('').reverse().join(''))
     lalu tempel hasilnya ke dalam atob('...') di bawah.
   - Link grup WA dan folder Drive TIDAK ada di sini; ada di apps-script/Code.gs (server).
   - CP (kontak person) per lembaga: format nomor 628xxxx (tanpa + dan tanpa 0 di depan). Boleh lebih dari satu CP per lembaga. */
window.CFG = {
  API: atob('Y2V4ZS9BVEppUWhYeXlOZ3N4Z05Vajk3REcxeHpPWWp1R2NRM1ZmaEtMU0RUWHlpbEtrTGg5THZvVDd6V1YxdFQwVm9jLTdhd2JjeWZLQS9zL3NvcmNhbS9tb2MuZWxnb29nLnRwaXJjcy8vOnNwdHRo').split('').reverse().join(''),
  TA: "2027/2028",
  CP: {
    ra:  [{n: "Panitia RA Terpadu YAPIKA", hp: "6281332964445"}],
    mi:  [{n: "Panitia MI NU YAPIKA",       hp: "6281332964445"}],
    mts: [{n: "Panitia MTs YAPIKA",         hp: "6281332964445"}],
    ma:  [{n: "Panitia MA YAPIKA",          hp: "6281332964445"}]
  }
};
