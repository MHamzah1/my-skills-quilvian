# Jebakan yang Sudah Pernah Terjadi

Setiap baris berasal dari kejadian nyata. Tambahkan baris baru setiap menemukan jebakan lain.

## Frontend — tampilan

| Jebakan | Gejala | Perbaikan |
| --- | --- | --- |
| `ConfirmModal size="lg"` | Modal tetap 430 px karena kelas `modal-lg` ada di elemen dialog, bukan root modal | `modalClassName="region-confirm-modal-wide"` (550 px) |
| Isi `ConfirmModal` rata tengah | Label form dan catatan ikut rata tengah | Tambah `text-start` pada `formGrid` dan `formNote` |
| Escape di kalender/jam dalam modal | Menutup seluruh modal, isian hilang | Tutup popover dengan mengeklik pemicunya lagi (berlaku juga untuk skrip uji) |
| `tableStyles.primaryCell` + `supportingCell` di `<span>` | Dua baris menempel ("Cuti TahunanLV-001") — kelas sel bukan `display:block` | Pakai `<div>` untuk sel dua baris |
| `ClinicalWorkspaceShell` di lebar ≤ 768 px | `align-items:start` membuat area isi melebar mengikuti teks terpanjang (796 px di layar 390 px) | Di CSS Module halaman: `.shell > div > main, .shell > div > aside { align-self: stretch; width: 100%; min-width: 0; }` |
| `ClinicalSectionNav` mendatar di ponsel | Tiap item selebar layar, hanya satu terlihat | `.shell > div > aside nav > button { width: auto; }` |
| `ClinicalPageHeader` di ponsel | Tombol aksi terjepit, teks tersusun per huruf | `className` header + media query `flex-direction: column` dan `white-space: nowrap` pada wadah tombol |
| Label navigasi panjang | Terpotong "Data Kepegawaian Sa…" | Pendekkan label (≤ 18 karakter) |
| `StatusBadge status={label}` | Lencana tanpa warna | `status` hanya kunci sah; teks lewat `label` / peta status |
| Tailwind (`text-sm`, `grid-cols-2`) | Tidak berpengaruh apa pun | CSS Module bertoken atau utility Bootstrap yang ada |

## Frontend — logika & data

| Jebakan | Gejala | Perbaikan |
| --- | --- | --- |
| `useSearchParams` di rute statis | Build gagal/peringatan prerender | Bungkus view dengan `<Suspense>` di `page.jsx` |
| Fungsi service yang selalu `createHrUnavailableError` | Layar selalu "belum tersedia" padahal endpoint ada (contoh: jadwal saya) | Cari endpoint pengganti di backend (`my-schedule`) dan pakai itu |
| Payload ditebak dari nama field UI | Backend 400 (tukar shift mengirim tanggal, backend butuh `shiftAssignmentId`) | Baca DTO request; pilih entitas lewat endpoint `*-options` |
| Akun tanpa `WorkforceProfileId` | Puluhan layar mandiri 404 "belum terhubung dengan workforce profile" | Tampilkan peringatan jelas di level halaman; uji juga dengan akun pegawai sungguhan |
| Izin belum termuat | Tab berizin berkedip/hilang | `useEffectivePermissions().loaded`; anggap "tidak diizinkan" sampai termuat |
| Hook mengimpor dari view | Arah dependensi terbalik | Helper bersama taruh di `lib/constants` atau `utils` |
| Unit test membaca isi berkas | Test gagal karena komentar menyebut path lama (`/karyawan/DaftarPengajuan/`) | Hindari menulis path lama di komentar; sesuaikan test yang memeriksa desain lama |
| Grup menu berizin | Butir tanpa `requiredPermission` tampil untuk semua orang, termasuk menu klinis untuk staf keuangan | Sengaja tentukan `requiredPermission` / `permissions` per butir |

## Repo & alat

| Jebakan | Gejala | Perbaikan |
| --- | --- | --- |
| Berkas CRLF (`menu-items.jsx`, banyak dokumen) | `grep` dengan `$` meleset; sisipan LF membuat akhir baris campuran | Cek `grep -c $'\r$' file` vs `wc -l`; skrip penyunting deteksi `\r\n` |
| Git Bash mengubah argumen `/self-services` | Menjadi `C:/Program Files/Git/self-services` | `MSYS_NO_PATHCONV=1 node script.mjs "/self-services"` |
| `git archive ... \| tar` di PowerShell 5.1 | Arsip rusak (pipa teks) | Jalankan lewat `cmd /c` atau Git Bash |
| `bin` backend terkunci | `dotnet build` gagal menyalin DLL | `dotnet build -o <folder scratch>` |
| Sesi lain bekerja paralel | Berkas berubah di tengah sesi | `git status` sebelum menulis; jangan menimpa perubahan yang bukan milik sesi ini |
| Membaca `appsettings*.json` lewat keluaran test | Rahasia (connection string, JWT key) ikut tercetak | Jangan mengutip isinya di chat atau dokumen |
| Kalender `FilterDatePicker` di skrip uji | Terbuka di bulan nilai yang sudah terisi, bukan bulan ini — navigasi "maju N bulan" mendarat di bulan yang salah | `pickDate(page, label, "YYYY-MM-DD")` di `cdp-lib.mjs` menghitung dari bulan yang sedang tampil |
| Banyak `*-lib.mjs` di `test-with-agy/scripts` | Skrip memuat lib tugas lain (`connect is not a function`) | Cari lib berdasarkan awalan nama berkas sendiri |
| Skrip PowerShell tanpa `exit` | Exit code mewarisi perintah native terakhir (mis. `npm test` = 1) | Tutup skrip dengan `exit` yang bermakna |
