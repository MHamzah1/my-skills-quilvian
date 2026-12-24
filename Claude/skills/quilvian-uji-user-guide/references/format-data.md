# Format data.json

Contoh lengkap ada di [contoh-data.json](contoh-data.json). Semua teks boleh memakai `**tebal**` di bagian `guide`.

| Kolom | Isi |
| --- | --- |
| `judul` | Nama menu. Dipakai sebagai judul dan nama berkas. |
| `sistem`, `tanggal` | Tampil di sampul User Guide. |
| `folderGambar` | Folder screenshot PNG atau JPG, relatif terhadap `data.json`. |
| `testCase[]` | `utama` (opsional, `false` untuk kasus tambahan yang tidak menahan User Guide), `menu`, `skenario`, `jenis` (Positif/Negatif), `akun`, `prasyarat`, `langkah` (daftar), `data`, `harapan`, `aktual`, `status`, `bukti`, `bab` |
| `masterData[]` | `data`, `status`, `kondisi`, `tindakan` |
| `temuan[]` | Lihat bagian Temuan di bawah |
| `dataTertinggal[]` | `jenis`, `nomor`, `status`. Data uji yang masih ada di server. |
| `guide.untuk` | Nama rumah sakit atau client. Tampil di sampul. |
| `guide.istilahDiizinkan` | Opsional. Istilah yang tetap boleh dipakai walau terdeteksi teknis. |
| `guide.bab[]` | `judul` dan `isi` (daftar blok di bawah) |
| `video[]` | Slide judul: `judul`, `keterangan`. Slide gambar: `berkas`, `keterangan`, `detik` (opsional). |

## Temuan

Cara menentukan isinya ada di [analisis-masalah.md](analisis-masalah.md).

| Kolom | Isi | Wajib untuk |
| --- | --- | --- |
| `temuan` | Judul masalah dalam satu kalimat | Semua |
| `tingkat` | `Tinggi`, `Sedang`, atau `Rendah` | Semua |
| `jenis` | Salah satu jenis error di [analisis-masalah.md](analisis-masalah.md), ditulis persis | Tinggi, Sedang |
| `langkah`, `hasil`, `harapan`, `saran` | Cara mengulang, yang terjadi, yang seharusnya, usulan perbaikan | Tinggi, Sedang |
| `penyebab`, `bukti` | Penyebab dan dasar kesimpulannya | Semua jenis selain Perlu pengecekan lanjutan |
| `lokasi` | Berkas dan baris kode | Aturan proses, Fungsi, dan Tampilan belum sesuai |
| `perluDicek` | Pemeriksaan yang masih kurang | Perlu pengecekan lanjutan |
| `menu`, `gambar`, `rekaman`, `kode`, `pemilik` | Gambar dari `folderGambar` disalin ke folder laporan dengan nama kode error. `kode` bawaannya E-01, E-02, dan seterusnya. | Opsional |
| `selesai` | Diisi sesudah lulus uji ulang, misalnya `"Diuji ulang 26 Des 2026, lulus"` | Masalah yang sudah beres |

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

Susunan bab dan aturan bahasanya ada di [bahasa-client.md](bahasa-client.md).
