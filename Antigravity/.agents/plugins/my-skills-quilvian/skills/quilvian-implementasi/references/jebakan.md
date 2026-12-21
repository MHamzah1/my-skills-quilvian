# Jebakan yang Sudah Pernah Terjadi

Setiap baris berasal dari kejadian nyata. Tambahkan baris baru setiap menemukan jebakan lain.

## Frontend — tampilan

| Jebakan | Gejala | Perbaikan |
| --- | --- | --- |
| `ConfirmModal size="lg"` | Modal tetap 430 px karena kelas `modal-lg` ada di elemen dialog, bukan root modal | `modalClassName="region-confirm-modal-wide"` (550 px) |
| Isi `ConfirmModal` rata tengah | Label form dan catatan ikut rata tengah | Tambah `text-start` pada `formGrid` dan `formNote` |
| `ConfirmModal message` bersama `children` | Teks `message` tidak tampil sama sekali bila modal punya isi lain (25 Nov: konfirmasi Tarik Usulan kosong) | Tulis teks konfirmasi sebagai `<p className={`${hrStyles.formNote} text-start`}>` di dalam isi modal |
| Escape di kalender/jam dalam modal | Menutup seluruh modal, isian hilang | Tutup popover dengan mengeklik pemicunya lagi (berlaku juga untuk skrip uji) |
| `tableStyles.primaryCell` + `supportingCell` di `<span>` | Dua baris menempel ("Cuti TahunanLV-001") — kelas sel bukan `display:block` | Pakai `<div>` untuk sel dua baris |
| `ClinicalWorkspaceShell` di lebar ≤ 768 px | `align-items:start` membuat area isi melebar mengikuti teks terpanjang (796 px di layar 390 px) | Di CSS Module halaman: `.shell > div > main, .shell > div > aside { align-self: stretch; width: 100%; min-width: 0; }` |
| `ClinicalSectionNav` mendatar di ponsel | Tiap item selebar layar, hanya satu terlihat | `.shell > div > aside nav > button { width: auto; }` |
| `ClinicalPageHeader` di ponsel | Tombol aksi terjepit, teks tersusun per huruf | `className` header + media query `flex-direction: column` dan `white-space: nowrap` pada wadah tombol |
| Label navigasi panjang | Terpotong "Data Kepegawaian Sa…" | Pendekkan label (≤ 18 karakter) |
| `DataTable` bersama di area tengah workspace | `.dataTable { min-width: max(840px, 100%) }` sedangkan area tengah ±566 px (layar 1440) → kolom Status/Aksi terdorong keluar, tabel bergeser | Kolom sesedikit mungkin (gabungkan baris pendukung) + kelas lokal `.compactTable table { min-width: 520px }` di `self-service-workspace.module.css`; ukur `table.width` vs wadah |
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
| `BaseInputField` dengan `field.type: "number"` dan `onChange(name, value)` | Normalizer bawaan hanya bilangan bulat: "0.5" menjadi "5", lalu dijepit `min/max` (kursi 0,5 FTE jadi 1, formasi 0,5 tersimpan 5 — 30 Nov, PLAN-REPAIR-011) | Isian desimal: `type: "text"`, `inputMode: "decimal"`, `normalizeValue` desimal sendiri; atau props `type="number"` + `onChange(event)` satu argumen (nilai mentah) |
| Pemetaan galat per status di util layar | Semua 409 diganti "diubah orang lain", padahal backend memakai 409 juga untuk data ganda ("… sudah diisi", "… sudah ada") | Pesan server dipakai bila ada; kalimat bawaan hanya cadangan untuk respons tanpa pesan |
| Toast lalu `router.replace` ke rute `[id]` yang di-`key={id}` | Komponen detail dipasang ulang, toast hilang — pengguna tidak tahu draf sudah dibuat | Bawa pesan lewat `sessionStorage` dan baca di layar tujuan saat mount |
| `ResourceFilterSelect`/`HrResourceField` di dialog Ubah | Nilai tersimpan tampil "Pilih …" karena id-nya belum ada di halaman opsi pertama | Kirim `selectedOption={{ value, label }}` dari data baris |
| `params` sinkron di `page.jsx` rute dinamis (Next.js 16) | `params` berupa Promise, jadi `params.hash` selalu `undefined` (21 Des: verifikasi QR surat selalu "Hash verifikasi tidak tersedia.", PLAN-REPAIR-053) | `export default async function Page({ params }) { const { hash } = (await params) \|\| {}; }` |
| Tautan unduh `<a href="/api/v1/...">` | Menuju server Next.js (`:3000`), 404, tanpa token | Fungsi service `responseType: "blob"` + `saveBlobAsFile`; badan galat Blob diurai `withHrJsonErrorBody` |
| Nilai opsi filter ditebak (mis. `dueStatus=normal`) | Backend memakai `switch` dengan cabang bawaan `Where(x => false)`: selalu 0 baris tanpa galat | Samakan nilai opsi dengan cabang `switch` backend |

## Repo & alat

| Jebakan | Gejala | Perbaikan |
| --- | --- | --- |
| Berkas CRLF (`menu-items.jsx`, banyak dokumen) | `grep` dengan `$` meleset; sisipan LF membuat akhir baris campuran | Hitung byte: `python -c "b=open(p,'rb').read();c=b.count(b'\r\n');print(c,b.count(b'\n')-c)"`; samakan dengan `git show HEAD:<path>`; skrip penyunting deteksi `\r\n` |
| `grep -c $'\r$'` di Git Bash Windows | Melaporkan semua baris "CRLF" padahal berkasnya LF (24 Nov: berkas LF dikira CRLF; konversi `sed 's/$/\r/'` hasilnya tidak konsisten antarberkas) | Jangan percaya grep untuk akhir baris; pakai hitungan byte Python di atas. Berkas baru ikuti akhir baris berkas sejenis di HEAD |
| Git Bash mengubah argumen `/self-services` | Menjadi `C:/Program Files/Git/self-services` | `MSYS_NO_PATHCONV=1 node script.mjs "/self-services"` |
| `git archive ... \| tar` di PowerShell 5.1 | Arsip rusak (pipa teks) | Jalankan lewat `cmd /c` atau Git Bash |
| Redirect `>` di PowerShell 5.1 | Menghasilkan UTF-16LE BOM sehingga ESLint / Node gagal parse atau berubah encoding | Pakai `cmd /c "... > ..."` atau `[System.IO.File]::WriteAllText(..., [Text.UTF8Encoding]::new($false))` |
| `bin` backend terkunci | `dotnet build` gagal menyalin DLL | `dotnet build -o <folder scratch>` |
| Sesi lain bekerja paralel | Berkas berubah di tengah sesi | `git status` sebelum menulis; jangan menimpa perubahan yang bukan milik sesi ini |
| Membaca `appsettings*.json` lewat keluaran test | Rahasia (connection string, JWT key) ikut tercetak | Jangan mengutip isinya di chat atau dokumen |
| Kalender `FilterDatePicker` di skrip uji | Terbuka di bulan nilai yang sudah terisi, bukan bulan ini — navigasi "maju N bulan" mendarat di bulan yang salah | `pickDate(page, label, "YYYY-MM-DD")` di `cdp-lib.mjs` menghitung dari bulan yang sedang tampil |
| Banyak `*-lib.mjs` di `test-with-agy/scripts` | Skrip memuat lib tugas lain (`connect is not a function`) | Cari lib berdasarkan awalan nama berkas sendiri |
| Skrip PowerShell tanpa `exit` | Exit code mewarisi perintah native terakhir (mis. `npm test` = 1) | Tutup skrip dengan `exit` yang bermakna |
| `innerText` di skrip uji | Judul kartu/tajuk tabel ber-`text-transform: uppercase` terbaca "CUTI TAHUNAN\n2026" | Regex tidak peka huruf (`/i`) dan toleran spasi/baris baru |
| Butir menu bertingkat di uji browser | Tautan sub-menu tidak ada di DOM selama grup tertutup (sidebar virtual) | Ketik alamat di `getByLabel("Cari menu sidebar")` (pencarian mencocokkan label **dan** href), lalu cek `nav[aria-label="Sidebar navigation"] a[href="..."]` |
| Akun uji UAT pkb (`bawahan`, `atasan`, `asesor`, `relations`, `recruiter`, `manajer`) | Dihapus dari DB dev 10 Des 2026 (sebelumnya `bawahan` sudah 401 sejak 24 Nov) | Pegawai biasa: `bukanAtasan_nonAdmin` (**tanpa** izin `MyLeaveRequest`, jadi bagian Cuti & Lembur memang tidak tampil); penyetuju: `hartini`, `endang`, atau kepala unit `kepala*` |
| Unit test mengimpor konstanta lewat `@/` | Menambah `import "@/..."` di berkas konstanta aman karena `npm run test:unit` memakai `--import ./tests/helpers/register.mjs`; menjalankan `node --test` tanpa loader itu gagal palsu | Selalu jalankan test tunggal dengan `node --import ./tests/helpers/register.mjs --test <file>` |
| `page.route` dua kali dengan regex sama, beda method | Handler terakhir menangkap semua; `route.continue()` mengirim method lain ke backend sungguhan (PUT ditolak 404, uji "gagal") | Satu rute untuk semua method alamat itu, atau `route.fallback()` |
| Regex tiruan `/probations/{id}$` | Ikut mencegat alamat HALAMAN `/hr/lifecycle/probations/{id}` → layar berisi JSON mentah | Sertakan awalan API, mis. `/human-resource/probations/{id}$` |
| `ONLY=<kasus>` pada skrip uji yang tiruan POST-nya dipasang di kasus lain | Tiruan ikut terlewati, POST tembus ke backend dan data uji masuk DB (30 Nov: REQ--000003) | `connect()` memasang pengaman `context.route(/\/api\/v1\//)` yang menjawab 418 untuk setiap non-GET (kecuali `/auth/`); tiruan halaman memakai `route.fallback()` sehingga jatuh ke pengaman (sudah ada di `cdp-lib.mjs`) |
| `npm run build` di repo saat server standalone sesi lain berjalan dari `.next/standalone` | EBUSY atau merusak server orang lain | Build di salinan sumber (robocopy tanpa `node_modules`/`.next`/`.git` + junction `node_modules`), jalankan hasilnya di `:3710` (diizinkan CORS backend) |
| Build Turbopack di salinan dengan junction `node_modules` | Panic "Symlink [project]/node_modules is invalid, it points out of the filesystem root" | Di `next.config.js` salinan saja: `turbopack.root` dan `outputFileTracingRoot` = folder induk bersama (`C:/Users/Admin`). `server.js` lalu ada di `.next/standalone/<path relatif salinan>/`; salin `.next/static` dan `public` ke folder itu |
| Proyek uji backend HR (`Tests/QuilvianSystemBackend.HumanResourceTests`) per 25 Nov | Tidak terkompilasi (`WorkforcePayrollData*Tests.cs`) dan semua uji ber-DB gagal `no such function: btrim` (check constraint `PrlOpeningTaxBalanceConfiguration`) | Salinan csproj di scratch: `EnableDefaultCompileItems=false`, kecualikan `WorkforcePayrollData*Tests.cs` dan `Infrastructure\TestInfrastructure.cs`, sertakan salinan harness yang menambah `"btrim"` ke daftar `Khusus`; jalankan dengan `-p:OutDir=<scratch>` |
| `useHrRemoteData` dengan loader yang mengembalikan objek biasa (mis. hasil `Promise.all` digabung per kategori) | Tanpa `select`, hook mengambil `body.data` → `undefined` → `initialData`; data tidak pernah tampil (8 Des: kartu plafon restitusi selalu "-") | Beri `select: (x) => x \|\| {}`, atau kembalikan body ApiResponse dari loader |
| State awal formulir dihitung dari izin di `useState(() => ...)` | Saat halaman dibuka langsung izin belum termuat, mode awal salah dan tidak dihitung ulang (8 Des: Lembur Saya tersangkut di formulir SPKL). Lewat navigasi panel tidak terlihat karena izin sudah termuat | Pasang komponen sesudah `loaded` dan beri `key` menurut hak; uji juga dengan `page.goto` langsung, bukan hanya klik menu |
| `SummaryGrid` item `description` | Tidak dirender; komponen hanya menggambar `subtitle` dan `percent` | Pakai `subtitle` |
| `page.screenshot` di skrip uji CDP | Sering menunggu penuh 30 dtk sebelum jatuh ke `Page.captureScreenshot` → sapuan 31 menu ±30 menit | Batas waktu screenshot pendek (3 dtk) lewat env, fallback CDP tetap ada |
| Diag ponsel dengan akar `main` | Tata letak dasbor tidak punya `<main>` → `waitFor` habis waktu | Akar `.region-page-shell` |
| Tautan ke data pegawai dengan UUID mentah (`/hr/master-data/employee/{uuid}/workforce/...`) | Editor pegawai mengganti UUID menjadi token rute privat lalu `router.replace` ke `/{token}/workforce`; sub-path hilang dan pengguna mendarat di ringkasan profil (10 Des: tombol Lengkapi Kesiapan Data Pegawai, PLAN-REPAIR-029) | Daftarkan token dulu: `registerPrivateRouteToken({ scope: "hr-master-data-employee", type: "employee", id, label, code })`, lalu bangun alamat dengan token itu |
| Rute `/hr/master-data/employee/{id}/workforce/{key}/create` | Editor lama (`EmployeeWorkforceEditorView`) tampil tanpa gaya dan tidak ditautkan menu mana pun | Arahkan ke tab `/workforce/{key}` (`EmployeeWorkforceManageView`, tab langsung terpilih, tombol Tambah di tab) |
| Uji tautan "alamat memuat X" (`waitForURL(url => url.includes(...))`) | Lulus padahal halaman sesudahnya dialihkan ke alamat lain | Tunggu halaman stabil (5–8 dtk), lalu periksa alamat akhir dengan `endsWith` dan isi halaman tujuan |
| Batas SLA alur kerja dibaca dari `TrxWorkflowInstance.SlaDeadline` | Kolom itu selalu NULL; monitor overdue kosong dan laporan selalu 100% (21 Des) | Batas nyata di `DueAt` penugasan aktif lalu tahap aktif (urutan sama dengan kotak masuk) |
| Eskalasi/pengalihan dengan menulis `ApproverEmployeeId` | Kotak masuk hanya menampilkan penugasan `ApproverEmployeeId == null`, jadi tiket hilang dari semua kotak masuk | Pakai mesin resmi `WorkflowService.AddEscalationAssignmentAsync` (HRD-DEC-232) atau pola Plh (`AssignedApproverUserId` + `OriginalApproverUserId`) |
| `getByRole("button", { name: "Tutup" })` di modal | Cocok sebagian dengan tombol lain → strict mode violation | `{ name: "Tutup", exact: true }` lalu `.last()` |
