/* Skema form. Kolom di spreadsheet = nama field (k). Tambah/ubah field cukup di sini. */
(function () {
  const f = (k, l, t, o, opt) => ({ k, l, t: t || "t", o, opt });
  const INC = [
    "< Rp500.000",
    "Rp500.000 - Rp1.000.000",
    "Rp1.000.000 - Rp3.000.000",
    "> Rp3.000.000",
  ];
  window.SCHEMA = {
    title: "Formulir Pendaftaran RA Terpadu YAPIKA",
    sections: [
      {
        t: "Data Akun & Calon Siswa",
        f: [
          f("email", "Email", "e"),
          f("nama", "Nama lengkap"),
          f("nama_panggilan", "Nama panggilan"),
          f("jk", "Jenis kelamin", "r", ["Laki-laki", "Perempuan"]),
          f("usia_ra", "Usia masuk RA (per Juli)", "n", 0),
        ],
      },
      {
        t: "Data Ayah",
        f: [
          f("ayah", "Nama ayah"),
          f("ttl_ayah", "Tempat tanggal lahir ayah"),
          f("kerja_ayah", "Pekerjaan ayah"),
          f("hp_ayah", "No. HP ayah", "p"),
          f("hasil_ayah", "Pendapatan per bulan ayah", "s", INC),
        ],
      },
      {
        t: "Data Ibu",
        f: [
          f("ibu", "Nama ibu"),
          f("ttl_ibu", "Tempat tanggal lahir ibu"),
          f("kerja_ibu", "Pekerjaan ibu", "t", 0, 1),
          f("hasil_ibu", "Pendapatan per bulan ibu", "s", INC, 1),
          f("hp_ibu", "No. HP ibu", "p"),
        ],
      },
      {
        t: "Data Tambahan & Perlengkapan",
        f: [
          f("alamat", "Alamat tempat tinggal"),
          f("status_anak", "Status anak"),
          f("riwayat_kesehatan", "Riwayat kesehatan"),
          f("ukuran_seragam", "Ukuran seragam", "r", [
            "S",
            "M",
            "L",
            "XL",
            "XXL",
          ]),
        ],
      },
      {
        t: "Pernyataan & Persetujuan",
        f: [
          f(
            "setuju",
            "SETUJU – Saya bertanggung jawab bahwa data yang saya kirim adalah benar dan berlaku di muka hukum dan peraturan yang ada!",
            "c",
          ),
        ],
      },
    ],
  };
})();
