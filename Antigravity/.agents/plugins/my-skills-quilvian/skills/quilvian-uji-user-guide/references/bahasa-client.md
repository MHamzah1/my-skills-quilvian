# Menulis User Guide untuk Client

Pembacanya staf dan pimpinan rumah sakit. Mereka ingin tahu gunanya menu, langkahnya, dan hasilnya. Mereka tidak perlu tahu cara sistem dibuat atau diuji.

## Susunan bab

1. **Mengenal menu**: kebutuhan yang dijawab, diagram alur, satu contoh kejadian di rumah sakit, dan arti istilah yang muncul di layar
2. **Sebelum mulai**: siapa melakukan apa, dokumen yang perlu disiapkan, cara masuk
3. **Satu bab per pekerjaan**, urut sesuai alur. Judulnya pekerjaan ("Meminta pegawai baru"), bukan nama layar ("Form Pengajuan")
4. **Memberi persetujuan**, bila ada
5. **Tanya jawab**: arti status, kendala yang mungkin ditemui, pertanyaan umum

Setiap bab pekerjaan berisi: kapan menu dipakai, langkah bergambar, lalu catatan berlabel `Hasilnya` tentang apa yang terjadi sesudahnya.

## Bahasa

- Kalimat perintah pendek, menyapa pembaca dengan "Anda".
- Nama tombol, menu, dan status persis seperti di layar dan ditebalkan.
- Jelaskan istilah layar yang asing saat pertama muncul, misalnya FTE, gap, atau addendum.

| Jangan ditulis | Ganti dengan |
| --- | --- |
| workflow, approver | alur persetujuan, penyetuju |
| master data belum tersedia | pilihan tidak ditemukan, hubungi pengelola sistem |
| validasi gagal, error | isian belum lengkap, sebutkan yang harus dilengkapi |
| server dev, data uji | contoh data |

`buat-dokumen.mjs` menghentikan pembuatan PDF bila istilah teknis masih ada. Teks yang ditebalkan dilewati karena berisi nama di layar.

## Yang tidak boleh masuk

- Temuan, kekurangan aplikasi, status pengujian, dan nomor test case. Semuanya di Excel internal.
- Alamat server dev, nama akun testing, dan nama pegawai di gambar. Potong gambarnya, atau samarkan.
- Janji fitur yang belum ada.

Bila kekurangan aplikasi memengaruhi cara kerja pengguna, tulis langkah amannya saja. Contoh: "Buka dan baca dokumennya sebelum memberi keputusan", bukan "Dialog persetujuan belum menampilkan ringkasan". Kekurangannya tetap dilaporkan ke pengguna skill.

Langkah yang belum diuji tetap harus benar menurut kode, dan disebut di laporan akhir. Jangan menulisnya seolah sudah terbukti.
