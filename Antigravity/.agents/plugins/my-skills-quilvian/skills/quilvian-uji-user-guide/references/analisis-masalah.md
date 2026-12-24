# Menganalisis Masalah

Tujuannya menjawab satu pertanyaan: apakah **datanya belum siap**, atau **source code-nya rusak**? Jawaban itu menentukan siapa yang memperbaiki.

## Urutan pemeriksaan

1. **Ulangi masalahnya** dengan langkah yang sama. Singkirkan salah klik, sesi habis, dan jaringan lambat.
2. **Catat bunyi pesannya** persis seperti di layar, beserta akun dan nomor dokumennya.
3. **Cari pesan itu di kode.** Baca syarat yang memunculkannya: data apa yang dicari, atau aturan apa yang dilanggar.
4. **Periksa data yang dicari.** Buka layar masternya tanpa mengubah apa pun: master data, alur persetujuan beserta langkahnya, pengaturan, dan izin jabatan akun.
5. **Bandingkan dengan kasus lain.** Data lain yang lengkap berhasil: masalahnya di data. Semua data gagal dengan cara yang sama: masalahnya cenderung di kode.
6. **Baca alurnya sampai tersimpan.** Untuk hasil yang salah tanpa pesan, telusuri dari tombol di layar, ke layanan, ke tabel yang ditulis dan dibaca.

## Menentukan jenis

| Yang ditemukan | Jenis |
| --- | --- |
| Master data, alur persetujuan, atau pengaturan yang dicari kode belum ada atau belum aktif | Data belum siap |
| Akun tidak punya izin yang memang harus diberikan lewat pengaturan peran | Data belum siap |
| Dua master data saling bertentangan, dan kode menolaknya sesuai aturan | Data belum siap. Sebutkan bila butuh keputusan aturan |
| Data lengkap dan benar, tetapi hasil, hitungan, atau statusnya salah | Source code rusak |
| Pemeriksaan wajib tidak ada, misalnya pembuat bisa menyetujui dokumennya sendiri | Source code rusak |
| Layar membaca tabel lain dari yang ditulis, atau tombol membuka halaman yang keliru | Source code rusak |
| Tombol tampil untuk akun yang tidak berhak, lalu ditolak saat ditekan | Source code rusak |
| Struktur database berbeda dari yang ditulis kode, misalnya nilai bawaannya | Source code rusak (migrasi) |
| Terjadi sekali dan tidak bisa diulang, atau kodenya tidak bisa dibaca | Belum pasti |

Pesan yang membingungkan pada masalah data adalah masalah kedua. Catat terpisah dengan tingkat Rendah.

## Menentukan tingkat

| Tingkat | Kapan |
| --- | --- |
| Tinggi | Proses berhenti, data salah tersimpan, atau aturan persetujuan dan hak akses terlanggar |
| Sedang | Pekerjaan masih bisa selesai, tetapi menyesatkan atau butuh jalan memutar |
| Rendah | Tampilan, istilah, atau kenyamanan. Tidak menahan User Guide |

## Bukti

- **Data belum siap:** sebutkan data yang dicari dan layar yang menunjukkan data itu kosong atau bertentangan.
- **Source code rusak:** sebutkan berkas dan nomor baris, serta apa yang kurang atau salah di sana.
- **Belum pasti:** tulis dugaan sebagai dugaan, lalu isi `perluDicek`.
- Bedakan yang **terlihat saat uji** dari yang **dibaca dari kode**. Akibat yang hanya dibaca dari kode ditulis "dari kode, belum diuji".
- Kode di komputer bisa lebih baru dari yang terpasang di server dev. Bila teks di layar berbeda dari kode, sebutkan, dan minta versi server dicek sebelum memperbaiki.

## Contoh

| Gejala | Yang diperiksa | Kesimpulan |
| --- | --- | --- |
| "Workflow definition aktif dengan kode PROFILE_CHANGE tidak ditemukan" | Kode mencari alur itu; alurnya belum aktif di server dev | Data belum siap |
| Pembuat berhasil menyetujui pengunduran diri yang ia buat | Fungsi persetujuan tidak membandingkan penyetuju dengan pembuat | Source code rusak |
| Baris gagal berlabel "Valid" | Nilai bawaan kolom di migrasi `true`, sedangkan di konfigurasi `false` | Source code rusak (migrasi) |
| Halaman membeku sesudah menyetujui | Terjadi sekali, datanya tetap tersimpan | Belum pasti |
