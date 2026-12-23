# Format data.json

Contoh lengkap ada di [contoh-data.json](contoh-data.json). Semua teks boleh memakai `**tebal**` di bagian `guide`.

| Kolom | Isi |
| --- | --- |
| `judul` | Nama menu. Dipakai sebagai judul dan nama berkas. |
| `sistem`, `tanggal` | Tampil di sampul User Guide. |
| `folderGambar` | Folder screenshot PNG atau JPG, relatif terhadap `data.json`. |
| `testCase[]` | `menu`, `skenario`, `jenis` (Positif/Negatif), `akun`, `prasyarat`, `langkah` (daftar), `data`, `harapan`, `aktual`, `status`, `bukti`, `bab` |
| `masterData[]` | `data`, `status`, `kondisi`, `tindakan` |
| `temuan[]` | `temuan`, `tingkat`, `menu`, `sumber`, `saran` |
| `guide.bab[]` | `judul` dan `isi` (daftar blok di bawah) |
| `video[]` | Slide judul: `judul`, `keterangan`. Slide gambar: `berkas`, `keterangan`, `detik` (opsional). |

## Blok isi User Guide

| Blok | Contoh |
| --- | --- |
| Paragraf | `{"teks": "Gunakan menu ini untuk ..."}` |
| Subjudul | `{"subjudul": "Membuat data"}` |
| Langkah | `{"langkah": ["Klik **Simpan**."], "mulai": 3}` |
| Gambar | `{"gambar": {"berkas": "a.png", "keterangan": "...", "potong": [x0,y0,x1,y1], "kotak": [[x0,y0,x1,y1]], "lebar": "80%"}}` |
| Dua gambar | `{"berdampingan": [{...}, {...}]}` |
| Catatan | `{"catatan": "...", "label": "Penting"}` |
| Tabel | `{"tabel": {"kepala": ["A","B"], "baris": [["1","2"]]}}` |
| Diagram alur | `{"alur": [["Batch", "Catat formasi"], ["Rencana", "Usulkan"]]}` |

Koordinat `potong` dan `kotak` memakai piksel gambar asli. Bila kotaknya lebih dari satu, nomornya otomatis 1, 2, 3, dan dirujuk di langkah sebagai (1), (2), (3).

## Susunan bab yang disarankan

1. Alur kerja dan persiapan: diagram alur, siapa melakukan apa, data yang harus siap
2. Masuk ke sistem
3. Satu bab per layar, urut sesuai alur kerja
4. Menyetujui dokumen, bila ada
5. Pesan yang sering muncul dan cara mengatasinya
