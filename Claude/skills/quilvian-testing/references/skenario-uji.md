# Katalog Skenario Uji Quilvian

Contoh lengkap yang sudah lulus: `QuilvianSystemFrontendDev/test-with-agy/scripts/rks-1124-01-superadmin.mjs`,
`rks-1124-03-pegawai.mjs`, `rks-1124-04-fase3.mjs`.

## Layar baru / ruang kerja

| ID | Prio | Skenario | Harapan |
| --- | --- | --- | --- |
| A01 | P0 | Buka halaman | Elemen inti (`data-testid`) tampil, tanpa galat |
| A02 | P1 | Menu sidebar | Butir baru ada (cek `href` di `nav[aria-label="Sidebar navigation"]`, viewport ≥ 1300 px); butir lama yang dihapus tidak ada |
| A1x | P0 | Setiap bagian & tab diklik satu per satu | URL `?section=&tab=` benar, konten termuat, teks > 30 karakter |
| A2x | P1 | Setiap tombol pintas (panel profil, Beranda, Aksi Cepat) | Mendarat di bagian/tab yang benar |
| A3x | P1 | Alamat lama | Dialihkan ke alamat baru |
| A33 | P2 | Parameter ngasal `?section=ngasal&tab=xyz` | Jatuh ke Beranda/tab pertama tanpa galat |
| A40 | P4 | Lebar 390 px | `diag-mobile.mjs` 0 elemen melebar |

## Izin & data pegawai

| ID | Prio | Skenario | Harapan |
| --- | --- | --- | --- |
| B01 | P0 | Akun pegawai berdata | Header identitas (nama, NIP, jabatan, unit) tampil; tanpa peringatan "belum terhubung" |
| B02 | P1 | Akun tanpa izin `My...` | Tab/bagian berizin tersembunyi; bagian tanpa tab tersisa hilang |
| B03 | P1 | Akun tanpa data pegawai (superadmin) | Peringatan jelas, bukan puluhan galat 404 |

## Form pengajuan (pola draf → kirim)

| ID | Prio | Skenario | Harapan |
| --- | --- | --- | --- |
| F1 | P2 | Kirim form kosong | Semua pesan wajib isi tampil; tidak ada POST |
| F2 | P2 | Teks terlalu pendek ("abc") | Pesan minimal karakter |
| F3 | P2 | Data terbalik (jam selesai < jam mulai, tanggal di luar periode) | Pesan aturan yang sama dengan backend |
| F4 | P2 | Kalender `min/max` | Tanggal terlarang `disabled`; tombol "Hari ini" nonaktif bila di luar batas |
| F5 | P1 | Isi lengkap → kirim (POST dicegat) | Payload persis DTO (nama field, format `YYYY-MM-DD`, jam tanpa zona = WIB `YYYY-MM-DDTHH:mm:00`), lalu POST submit/kirim; modal tertutup; toast sukses |
| F6 | P1 | Aksi baris (Kirim / Batalkan / Hapus / Terima / Tolak) | Tampil hanya sesuai flag backend (`canSubmit`, `availableActions`) dan izin |

## Data yang belum ada di DB

Suntik lewat GET tiruan, misalnya cuti disetujui untuk pembatalan atau panggilan kembali untuk
konfirmasi; lalu uji badge, baris ringkasan, tombol pintas, dan form konfirmasinya. Contoh di
`rks-1124-04-fase3.mjs` (C11–C22).

## Cara mengisi kontrol bawaan dari skrip

| Kontrol | Cara (lihat `cdp-lib.mjs`) |
| --- | --- |
| Field apa pun | `fieldIn(page, "Label")` = wadah `label` di modal terbuka |
| Select | `pickSelectOption(page, "Label", indeks)` — tombol `aria-haspopup="listbox"` lalu `[role=option]` |
| Tanggal | `pickDate(page, "Label", "2026-12-15")` — dialog `aria-label="Pilih tanggal"`; menavigasi dari bulan yang sedang tampil (kalender membuka bulan nilai yang sudah terisi); tanggal di luar min/max tidak bisa diklik |
| Tanggal relatif | `localDate(30)` = hari ini + 30 hari, format `YYYY-MM-DD` |
| Jam | `pickTime(page, "Label", jam, "menit")` — "Pilih jam"/"Pilih menit" lalu "Terapkan" |
| Textarea | `fieldIn(page, "Label").locator("textarea").fill(...)` |
| Tombol modal | `page.locator(".modal.show button", { hasText: "Kirim ke Atasan" }).last()` |
