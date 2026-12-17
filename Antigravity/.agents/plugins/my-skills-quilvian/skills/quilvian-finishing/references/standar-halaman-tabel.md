# Standar Halaman Tabel

Acuan: Unit Layanan,
`src/components/view/health-services/master-data/service-unit/master-data-service-unit-view.jsx`.
Padanan di SDM: `src/components/view/hr/master-data/organization/master-data-organization-view.jsx`
(Departemen). Gambar: [contoh-halaman-tabel.png](contoh-halaman-tabel.png).

## 1. Susunan

```text
┌ [Data Master]  Manajemen Unit Layanan ─────────────────────────────────────┐  Hero: tanpa tombol kerja
│ Satu kalimat penjelasan.                                                    │
└─────────────────────────────────────────────────────────────────────────────┘
[ TOTAL 4 ] [ AKTIF 3 ] [ NONAKTIF 1 ] [ REGISTRASI 2 ] [ KIOSK 1 ]               SummaryGrid
┌ Data Unit Layanan                                   [+ Tambah Unit Layanan] ┐  DataFilter: judul kiri, tombol kanan
│ Klik dua kali pada baris untuk membuka detail.                              │
│ [Tgl Mulai][Tgl Akhir][Periode][Penyaring khas][ Cari… ][25 baris][↻]       │
└─────────────────────────────────────────────────────────────────────────────┘
┌ NO │ TANGGAL DIBUAT │ KODE │ NAMA │ … │ DIBUAT OLEH │ STATUS ───────────────┐  DataTable
│  1 │ 01 Des 2026    │ …          klik dua kali = buka detail                 │
│ Menampilkan 1 sampai 4 dari 4 data                          « ‹ 1 › »       │
└─────────────────────────────────────────────────────────────────────────────┘
```

Urutannya tetap: judul → ringkasan → penyaring → pesan galat → tabel → jendela dan toast.

## 2. Aturan

Kode di kolom pertama sama dengan keluaran `status-finishing.mjs periksa`.

| Kode | Bagian | Aturan | Bobot |
| --- | --- | --- | --- |
| T1 | Judul | `Hero` berisi nama grup (`eyebrow`), nama menu (`title`), dan satu kalimat (`description`) | utama |
| T2 | Tombol | Tombol kerja (Tambah, Impor, Unduh) ada di `actions` pada `DataFilter`, bukan di `Hero`. Yang boleh tetap di judul hanya Kembali dan sakelar tampilan (Daftar/Hierarki) | utama |
| T3 | Ringkasan | `SummaryGrid` tepat di bawah judul, paling banyak 5 kartu, kartu pertama Total | utama |
| T4 | Judul tabel | `DataFilter` dengan `title` ("Data …" atau "Daftar …") dan `description` | utama |
| T5 | Penyaring | Ada pencarian (`searchPlacement="before-last"`) dan tombol atur ulang (`onReset`) | utama / ringan |
| T6 | Jumlah baris | `FilterSelect` jumlah baris (10, 25, 50, 100) sebagai penyaring terakhir | ringan |
| T7 | Halaman | `PaginationComponent={RegionPagination}` dengan `totalData` dan `totalPage` dari server | utama |
| T8 | Buka detail | `onRowDoubleClick` ke halaman detail, dengan petunjuk `getRowTitle`. Bukan satu klik | utama |
| T9 | Kolom No | Kolom pertama nomor urut dari `rowNumber` | ringan |
| T10 | Data kosong | `emptyTitle` menyebut nama datanya | ringan |
| T11 | Tabel | `DataTable`, bukan `<table>` buatan sendiri. Kisi jadwal dan matriks dikecualikan | utama |
| T12 | Gaya | Tanpa `style={{…}}`; pakai CSS Module dan token | ringan |
| T13 | Kolom Aksi | Tidak ada tombol Detail/Lihat bila baris sudah membuka detail | ringan |

### Tombol

- Satu tombol utama, paling kanan, tulisannya `+ Tambah <nama data>`. Dokumen yang diajukan memakai kata
  kerjanya sendiri, misalnya `+ Buat Pengajuan`.
- Tombol lain (`variant="secondary"`) di sebelah kirinya. `actions` menerima larik:
  `actions={[<BaseButton key="impor" …/>, <BaseButton key="tambah" …/>]}`.
- Tampil hanya bila akunnya berhak membuat. Cara kerjanya tidak berubah: yang tadinya membuka halaman
  `/create` atau jendela tetap begitu. Yang dipindah hanya letaknya.

### Ringkasan

- Angkanya dari endpoint `summary` controller yang sama. Cari `[HttpGet("summary")]` lebih dulu; di SDM
  lebih dari seratus controller sudah punya, hanya belum dipakai layarnya.
- Kirim penyaring yang sama ke `summary` bila endpointnya menerima, supaya angkanya ikut berubah.
- Belum ada endpointnya: tampilkan Total dari `totalData` saja, lalu catat di register. Jangan menghitung
  status dari baris yang sedang tampil, karena itu hanya satu halaman. Endpoint baru lewat planning.
- Judul kartu pendek dan berbahasa Indonesia (`Aktif`, `Menunggu`, `Ditolak`). `SummaryGrid` mengabaikan
  `description`; keterangan kecil memakai `subtitle`. Nominal rupiah memakai `layout="stacked"`.

### Penyaring

- Urutan: Tanggal Mulai, Tanggal Akhir, Periode, penyaring khas menu, Status, pencarian, jumlah baris, ↻.
- Pasang hanya yang dibaca server (lihat parameter query controller). Penyaring yang tidak dikirim
  membuat pengguna mengira datanya sudah tersaring.
- Pilihan pertama setiap penyaring adalah "Semua …", bukan nilai kosong tanpa nama.
- Mengubah penyaring apa pun mengembalikan ke halaman 1.

### Kolom

- Urutan: No, Tanggal Dibuat, Kode/Nomor, Nama (tebal), kolom khas, Dibuat Oleh, Status. Lewati kolom yang
  datanya tidak dikirim server.
- Status selalu `StatusBadge` atau `HrStatusBadge` dengan label Indonesia, bukan kode server.
- Kolom Aksi hanya untuk pekerjaan yang memang dilakukan dari daftar, misalnya Setujui atau Unduh. Ubah dan
  Hapus ada di halaman detail. Tombol di dalam baris harus menghentikan klik gandanya dengan
  `onDoubleClick={(event) => event.stopPropagation()}` pada pembungkusnya.
- Jangan menampilkan UUID. Angka rata kanan, nomor dan status rata tengah atau kiri.

### Membuka detail

- Klik dua kali pada baris, atau Enter saat baris terpilih (sudah ditangani `DataTable`).
- Menu tanpa halaman detail tetap memakai jendelanya sendiri, dan dibuka dengan klik dua kali juga.
- Data pegawai memakai token rute privat, bukan id di alamat. Ikuti `openDetail` di hook halamannya.

## 3. Kerangka kode

Nama di bawah contoh; sesuaikan dengan service dan konstanta halaman itu. Pembungkus `regionTheme` dan
`regionDataTable` yang sudah ada di halaman SDM dibiarkan, tampilannya sama dengan contoh.

```jsx
const EMPTY_FILTERS = Object.freeze({ search: "", status: "", pageSize: 25 });

const [filters, setFilters] = useState(EMPTY_FILTERS);
const [pageNumber, setPageNumber] = useState(1);
const ubah = (nama, nilai) => { setFilters((lama) => ({ ...lama, [nama]: nilai })); setPageNumber(1); };

const list = useHrRemoteData((signal) => Service.getPaged({ ...filters, pageNumber }, signal), [filters, pageNumber],
  { enabled: loaded && canRead, initialData: EMPTY_PAGED_RESULT, select: selectUnwrappedPaged, fallbackMessage: "Gagal memuat …" });
const summary = useHrRemoteData((signal) => Service.getSummary(signal), [], { enabled: loaded && canRead, select: selectUnwrappedObject });
const openDetail = (row) => router.push(ROUTES.detail(row.id));

<Hero eyebrow="Siklus Kepegawaian" title="Permintaan Rekrutmen" description="…" />

<SummaryGrid items={summaryItems} loading={summary.loading} minWidth={155} />

<DataFilter
  title="Data Permintaan Rekrutmen"
  description="Klik dua kali pada baris untuk membuka detail."
  searchKeyword={filters.search}
  searchPlaceholder="Cari nomor atau jabatan..."
  onSearchChange={(nilai) => ubah("search", nilai)}
  searchPlacement="before-last"
  onReset={() => { setFilters(EMPTY_FILTERS); setPageNumber(1); }}
  resetDisabled={list.loading}
  loading={list.loading}
  actions={canCreate ? <BaseButton variant="primary" onClick={openCreate}>+ Tambah Permintaan</BaseButton> : null}
>
  <FilterSelect value={filters.status} placeholder="Status" options={STATUS_FILTER_OPTIONS} onChange={(nilai) => ubah("status", nilai)} />
  <FilterSelect value={String(filters.pageSize)} placeholder="Jumlah baris" icon="☷"
    options={[10, 25, 50, 100].map((n) => ({ value: String(n), label: `${n} baris` }))}
    onChange={(nilai) => ubah("pageSize", Number(nilai) || 25)} />
</DataFilter>

<InformationAlert variant="danger" message={list.errorMessage} />

<DataTable
  columns={columns} data={list.data.items} loading={list.loading}
  loadingText="Mengambil data permintaan rekrutmen..."
  emptyTitle="Data permintaan rekrutmen tidak ditemukan."
  emptyDescription="Coba gunakan filter lain atau tambahkan data baru."
  rowKey={(row) => row.id}
  onRowDoubleClick={openDetail} getRowTitle={() => "Klik dua kali untuk membuka detail"}
  pageNumber={pageNumber} pageSize={filters.pageSize}
  totalData={list.data.totalData} totalPage={list.data.totalPage || 1}
  onPageChange={setPageNumber} PaginationComponent={RegionPagination}
  sortLatestFirst={false}   // urutannya sudah dari server
/>
```

Kolom No:

```jsx
{ key: "no", header: "No", width: 76, align: "center",
  render: (_, meta) => <span className={baseStyles.rowNumber}>{meta?.rowNumber ?? "-"}</span> }
```

`RegionPagination` diimpor dari `@/components/features/pagination/pagination`, `baseStyles` dari
`@/style/components/features/base-features/base-data-components.module.css`.

## 4. Jebakan

- `before-last` berarti "sebelum anak terakhir". Jumlah baris harus menjadi anak terakhir, kalau tidak
  kotak pencarian jatuh di tempat yang salah.
- `DataTable` mengurutkan ulang menurut tanggal dibuat. Bila server sudah mengurutkan, isi
  `sortLatestFirst={false}`.
- `onRowClick` dan `onRowDoubleClick` bersamaan membuat klik pertama sudah berpindah halaman. Hapus
  `onRowClick`.
- Skrip uji dan unit test lama sering mencari tombol di `Hero` atau memakai satu klik; sesuaikan.

## 5. Daftar periksa di browser

| No | Pemeriksaan |
| ---: | --- |
| 1 | Susunan sama dengan gambar acuan pada lebar 1362 piksel |
| 2 | Tombol Tambah di kanan judul tabel, membuka formulir yang sama seperti sebelumnya |
| 3 | Tombol Tambah tidak tampil untuk akun tanpa hak membuat |
| 4 | Klik dua kali membuka detail yang benar; satu klik tidak berpindah halaman |
| 5 | Setiap penyaring mengirim parameter yang benar dan kembali ke halaman 1; ↻ mengosongkan semuanya |
| 6 | Angka ringkasan sama dengan jawaban server |
| 7 | Pindah halaman dan ganti jumlah baris bekerja |
| 8 | Keadaan memuat, kosong, gagal, dan tanpa izin tampil dengan kalimat yang jelas |
| 9 | Lebar 390 piksel: halaman tidak meluap, tabel digeser di dalam kartunya |
