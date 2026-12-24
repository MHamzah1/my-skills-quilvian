# Menganalisis Masalah

Tujuannya menjawab dua pertanyaan: masalahnya di **data dan pengaturan**, atau di **aplikasinya**? Lalu, jenis yang mana? Jawaban itu menentukan siapa yang menangani.

## Urutan pemeriksaan

1. **Ulangi masalahnya** dengan langkah yang sama. Singkirkan salah klik, sesi habis, dan jaringan lambat.
2. **Catat bunyi pesannya** persis seperti di layar, beserta akun dan nomor dokumennya.
3. **Cari pesan itu di kode.** Baca syarat yang memunculkannya: data apa yang dicari, atau aturan apa yang dilanggar.
4. **Periksa data yang dicari.** Buka layar masternya tanpa mengubah apa pun: master data, alur persetujuan beserta langkahnya, pengaturan, dan izin jabatan akun.
5. **Bandingkan dengan kasus lain.** Data lain yang lengkap berhasil: masalahnya di data. Semua data gagal dengan cara yang sama: masalahnya cenderung di aplikasi.
6. **Baca alurnya sampai tersimpan.** Untuk hasil yang salah tanpa pesan, telusuri dari tombol di layar, ke layanan, ke tabel yang ditulis dan dibaca.

## Menentukan jenis

| Yang ditemukan | Jenis | Yang menangani |
| --- | --- | --- |
| Master data, alur persetujuan, atau pengaturan yang dicari kode belum ada atau belum aktif | Data belum siap | Admin atau pemilik data |
| Dua master data saling bertentangan, dan sistem menolaknya sesuai aturan | Data belum siap. Sebutkan bila butuh keputusan aturan | Admin atau pemilik data |
| Akun tidak punya izin yang memang diberikan lewat pengaturan peran | Hak akses belum diatur | Admin |
| Pemeriksaan wajib tidak ada, misalnya pembuat bisa menyetujui dokumennya sendiri | Aturan proses belum sesuai | Developer |
| Tombol membuka halaman yang keliru, atau data yang ditulis dan dibaca berbeda tempat | Fungsi belum berjalan sesuai | Developer |
| Data lengkap, tetapi hasil, hitungan, atau nilai yang tersimpan salah, termasuk karena struktur database berbeda dari kode | Fungsi belum berjalan sesuai | Developer |
| Angka, teks, atau tombol di layar menyesatkan, sedangkan prosesnya benar | Tampilan belum sesuai | Developer |
| Tombol tampil untuk akun yang tidak berhak, tetapi ditolak saat ditekan | Tampilan belum sesuai | Developer |
| Terjadi sekali dan tidak bisa diulang, atau kodenya tidak bisa dibaca | Perlu pengecekan lanjutan | Ditentukan setelah dicek |

Dua jenis tambahan dipakai hanya bila terbukti berulang: `Aplikasi lambat atau tidak merespons`, dan `Koneksi ke sistem lain bermasalah`.

Bila satu error cocok dengan dua jenis, pilih yang menghentikan pengguna. Contoh: akun tanpa izin yang juga melihat petunjuk keliru adalah **Hak akses belum diatur**; petunjuknya dicatat terpisah sebagai **Tampilan belum sesuai**.

Pesan yang membingungkan pada masalah data adalah masalah kedua. Catat terpisah dengan tingkat Rendah.

## Menentukan tingkat

| Tingkat | Kapan |
| --- | --- |
| Tinggi | Proses berhenti, data salah tersimpan, atau aturan persetujuan dan hak akses terlanggar |
| Sedang | Pekerjaan masih bisa selesai, tetapi menyesatkan atau butuh jalan memutar |
| Rendah | Tampilan, istilah, atau kenyamanan. Tidak menahan User Guide |

## Bukti

- **Data belum siap** dan **Hak akses belum diatur:** sebutkan data atau izin yang dicari, dan layar yang menunjukkan keadaannya.
- **Aturan proses, Fungsi, dan Tampilan belum sesuai:** sebutkan berkas dan nomor baris, serta apa yang kurang di sana.
- **Perlu pengecekan lanjutan:** tulis dugaan sebagai dugaan, lalu isi `perluDicek`.
- Bedakan yang **terlihat saat uji** dari yang **dibaca dari kode**. Akibat yang hanya dibaca dari kode ditulis "dari kode, belum diuji".
- Kode di komputer bisa lebih baru dari yang terpasang di server dev. Bila teks di layar berbeda dari kode, sebutkan, dan minta versi server dicek sebelum memperbaiki.

## Contoh

| Gejala | Yang diperiksa | Kesimpulan |
| --- | --- | --- |
| "Workflow definition aktif dengan kode PROFILE_CHANGE tidak ditemukan" | Kode mencari alur itu; alurnya belum aktif di server dev | Data belum siap |
| Pembuat berhasil menyetujui pengunduran diri yang ia buat | Fungsi persetujuan tidak membandingkan penyetuju dengan pembuat | Aturan proses belum sesuai |
| Baris gagal berlabel "Valid" | Nilai bawaan kolom di migrasi `true`, sedangkan di konfigurasi `false` | Fungsi belum berjalan sesuai |
| Halaman membeku sesudah menyetujui | Terjadi sekali, datanya tetap tersimpan | Perlu pengecekan lanjutan |
