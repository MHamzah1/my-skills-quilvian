# Standar Halaman Detail

Acuan: Detail Departemen,
`src/components/view/hr/master-data/organization/detail/organization-detail-view.jsx`, memakai
`BaseDetailView`. Gambar: [contoh-halaman-detail.png](contoh-halaman-detail.png).

## 1. Pilih kerangkanya

| Keadaan | Kerangka | Contoh hidup |
| --- | --- | --- |
| Master data sederhana: daftar label dan nilai, tombol Perbarui dan Hapus | `BaseDetailView` dengan `detailRows` | Departemen dan halaman Master Data lain |
| Halaman SDM dengan tabel, formulir, alur persetujuan, atau beberapa bagian (path di bawah relatif terhadap `src/components/view/hr/`) | `HrDetailPage` + `HrDetailSection` dari `@/components/features/hr/shared/hr-detail` | `workforce-planning/headcount-request-detail-view.jsx`, `exit-clearance/exit-clearance-detail-view.jsx` |
| Halaman kerja dua kolom | `HrDetailPage`, di dalamnya `detailLayout` + `detailLayoutWithSidePanel` | `workforce-planning/initial-formation-batch-detail-view.jsx` |
| Modul selain SDM (path relatif terhadap `src/components/view/`) | `BaseDetailView` + `BaseDetailSection` | `corporate/asset-management/movement/asset-loan-detail-view.jsx` |

## 2. Susunan

```text
┌ [Grup menu]  Nama atau nomor data              [Kembali] [Perbarui] [Hapus] ┐  tombol di kanan judul
└─────────────────────────────────────────────────────────────────────────────┘
  pesan galat / peringatan / kartu angka (bila ada)
[ Tanggal dibuat │ Dibuat oleh │ Tanggal diubah │ Diubah oleh ]                  hanya yang dikirim server
┌ Informasi Utama ─────────────────────────────── [8 item] [● Status] ────────┐
│ [Label / Nilai]            [Label / Nilai]                                   │  kotak dua kolom
└─────────────────────────────────────────────────────────────────────────────┘
┌ Informasi Tambahan ──────────────────────────────────────── [2 item] ───────┐
└─────────────────────────────────────────────────────────────────────────────┘
┌ Bagian tabel ─────────────────────────────── [12 item] [+ Tambah Baris] ────┐
└─────────────────────────────────────────────────────────────────────────────┘
```

## 3. Aturan

Kode di kolom pertama sama dengan keluaran `status-finishing.mjs periksa`.

| Kode | Aturan | Bobot |
| --- | --- | --- |
| D1 | Memakai `BaseDetailView` atau `HrDetailPage` | utama |
| D2 | Tidak ada `HrPanel` lagi di halaman; gantinya `HrDetailSection`. `HrInfoGrid` di dalam jendela boleh tetap | utama |
| D3 | Tabel memakai `DataTable` di dalam bagian | ringan |
| D4 | Tanpa `style={{…}}` | ringan |

Yang tidak bisa diperiksa skrip, dan tetap wajib:

- **Judul** = nama atau nomor datanya, bukan "Detail …". `eyebrow` = grup menunya.
- **Tombol** urut Kembali (sekunder), tombol lain, lalu tombol utama. Yang merusak memakai `danger`.
  Satu pekerjaan satu tombol; jangan ada dua tombol dengan fungsi sama.
- **Status** sebagai lencana di judul bagian pertama, bukan sebagai baris data.
- **Label Indonesia** yang dipahami staf, misalnya "Nomor Pemisahan", bukan "Separation Number". Jangan
  menampilkan UUID, kode enum (`ServiceCoverage`), atau kode keputusan (`FIN-DEC-170`, `AC 1`).
- **Nilai kosong** tampil "-", nol tetap "0". Data yang tidak pernah dikirim server tidak usah ditampilkan.
- **Memuat, gagal, dan ditolak**: judul dan tombol Kembali tetap ada.
- Data yang sama tidak tampil dua kali.

## 4. Kerangka kode (SDM)

```jsx
<>
  <HrDetailPage
    eyebrow="Perencanaan Strategis SDM"
    title={data?.requestNumber || "Detail Pengajuan"}
    description="Satu kalimat penjelasan."
    actions={<>
      <BaseButton variant="secondary" onClick={goBack}>Kembali</BaseButton>
      {canUpdate && <BaseButton variant="primary" onClick={openEdit}>Ubah</BaseButton>}
    </>}
    denied={loaded && !canRead} deniedMessage="Akun ini belum berhak melihat pengajuan."
    ready={Boolean(data)} loading={!loaded || detail.loading} loadingText="Memuat rincian..."
    errorMessage={detail.errorMessage}
    createdAt={data?.createdAt} updatedAt={data?.updatedAt} updatedBy={data?.updatedByName}
    toasts={toasts} onCloseToast={closeToast}
  >
    {data && (<>
      <HrDetailSection title="Informasi Utama" actions={<HrStatusBadge map={STATUS} code={data.status} />}
        items={[{ label: "Unit", value: data.unitName }, { label: "Alasan", value: data.reason, wide: true }]} />
      <HrDetailSection title="Kursi" count={data.seats.length} actions={…}><DataTable … /></HrDetailSection>
    </>)}
  </HrDetailPage>
  {/* jendela di luar HrDetailPage */}
  <ConfirmModal … />
</>
```

`HrDetailSection`: `title` dan `description` harus teks, `items` `{ label, value, hidden, wide, key }`,
`count` untuk bagian tabel. Prop lain `HrDetailPage`: `alerts`, `summaryItems`, `summaryLayout="stacked"`,
`deniedVariant`, `deniedTitle`.

## 5. Jebakan

- Isi `HrDetailPage` tetap dievaluasi saat data kosong. Jaga dengan `{data && (…)}`.
- Kartu memakai `overflow: hidden`. Daftar pilihan di dalamnya wajib `menuPortal` (`BaseSelectField`,
  `HrResourceField`, `ResourceFilterSelect`, `FilterSelect`).
- `BaseDetailCard` (dipakai `detailRows`) menyembunyikan label berakhiran "id" seperti "Valid", dan
  membuang nilai kosong. Untuk data seperti itu pakai `HrDetailSection`.
- `finally(() => setLoading(false))` tanpa memeriksa `signal.aborted` mematikan pesan memuat.
- Hapus impor gaya yang tidak dipakai, lalu cek nama yang ikut terhapus. ESLint proyek ini tidak memeriksa
  `no-undef`, jadi layar bisa gagal tanpa peringatan lint.
- Rute dinamis yang alamatnya berbeda dari menu perlu didaftarkan di `INDUK_DETAIL` pada
  `status-finishing.mjs`.

## 6. Daftar periksa di browser

| No | Pemeriksaan |
| ---: | --- |
| 1 | Susunan sama dengan gambar acuan pada lebar 1362 piksel |
| 2 | Isi sebelum dan sesudah sama, kecuali yang sengaja diubah |
| 3 | Setiap tombol membuka jendela atau halaman yang sama, dan data yang dikirim sama |
| 4 | Daftar pilihan dan kalender di dalam kartu terbuka utuh |
| 5 | Memuat, gagal, tidak ditemukan, dan ditolak tampil dengan judul dan tombol Kembali |
| 6 | Setiap status utama: draf, diajukan, disetujui, ditolak atau dibatalkan |
| 7 | Lebar 390 piksel tidak meluap |
