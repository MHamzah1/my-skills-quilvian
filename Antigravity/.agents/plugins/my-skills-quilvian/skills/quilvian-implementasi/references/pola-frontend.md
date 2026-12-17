# Pola Frontend Quilvian (terbukti di Ruang Kerja Saya, 24 Nov 2026)

Contoh hidup: `src/components/view/self-services/human-resource/{schedule-change,resignation,
attendance-dispensation,leave-cancellation,leave-recall}/*-employee-view.jsx` dan
`src/components/view/self-services/workspace/`.

## 1. Service

```js
// src/lib/services/hr/employee-self-service.js
const unwrap = (response) => response?.data?.data ?? response?.data;   // ApiResponse<T> → T
const RESIGNATION_BASE = "/v1/self-services/human-resource/resignation-requests"; // tanpa /api

getResignations: async (params = {}, signal) => {
  const res = await InstanceAxios.get(`${RESIGNATION_BASE}${buildQueryString(params)}`, { signal });
  return unwrap(res);                 // PagedResult → { items, totalData, totalPage, ... }
},
createResignation: async (payload) => unwrap(await InstanceAxios.post(RESIGNATION_BASE, payload)),
```

Setiap fungsi diberi komentar DTO-nya (`/** CreateXRequest { a, b } */`).

## 2. Data & aksi di view

```js
import { EMPTY_PAGED_RESULT, selectUnwrappedList, selectUnwrappedObject, selectUnwrappedPaged,
  useHrAction, useHrRemoteData, useHrToasts, useStrictPermissions } from "@/lib/hooks/hr/use-hr-remote-data";

const { can } = useStrictPermissions();           // can(["MyResignation", "Create"]) — true hanya bila izin termuat & diizinkan
const list = useHrRemoteData(
  (signal) => EmployeeSelfService.getResignations({ pageNumber, pageSize: 10, sortDirection: "desc" }, signal),
  [pageNumber],                                     // pemicu muat ulang
  { initialData: EMPTY_PAGED_RESULT, select: selectUnwrappedPaged, fallbackMessage: "Gagal memuat ..." },
);                                                  // → { data, loading, errorMessage, reload }
const { toasts, pushToast, closeToast } = useHrToasts();   // pushToast("success" | "warning" | "danger", pesan)
const { running, actionError, run, clearActionError } = useHrAction();
const result = await run(() => EmployeeSelfService.createResignation(payload), "Pesan gagal bawaan");
if (result.ok) { /* result.body = hasil service */ }
```

- `select` untuk service yang sudah `unwrap`: `selectUnwrappedPaged` / `selectUnwrappedList` /
  `selectUnwrappedObject`. Untuk service yang mengembalikan body mentah: `selectPagedResult`.
- Data yang hanya perlu saat modal terbuka: `enabled: showForm`, deps `[showForm]`.
- Kirim lalu ajukan (draf → submit) dalam satu klik; bila submit gagal, beri toast "Draf tersimpan,
  tetapi belum terkirim: ... Kirim ulang dari daftar." dan sediakan tombol **Kirim** pada baris yang
  `canSubmit`/`availableActions` mengizinkan.
- `idempotencyKey`: `globalThis.crypto?.randomUUID?.() || \`${Date.now()}-${Math.random()...}\``.

## 3. Kerangka layar daftar

Halaman menu yang berisi tabel mengikuti contoh Unit Layanan. Aturan dan kerangka lengkapnya ada di skill
quilvian-finishing, `references/standar-halaman-tabel.md`. Yang paling sering keliru: tombol Tambah ada di
kanan judul tabel (`actions` pada `DataFilter`), **bukan** di `Hero`, dan detail dibuka dengan klik dua kali.

```jsx
<div className={`administrator-region-page ${baseStyles.dataPage} ${themeStyles.regionTheme}`}>
  <div className={`region-page-shell ${baseStyles.dataShell} ${tableStyles.tableShell}`}>
    <Hero eyebrow="Layanan Mandiri" title="..." description="..." />
    <SummaryGrid items={summaryItems} loading={summary.loading} minWidth={155} />
    <DataFilter title="Data ..." description="Klik dua kali pada baris untuk membuka detail." searchKeyword={...} onSearchChange={...} onReset={...}
      actions={canCreate ? <BaseButton variant="primary" onClick={openForm}>+ Tambah ...</BaseButton> : null}>
      {/* penyaring khas, lalu jumlah baris sebagai anak terakhir */}
    </DataFilter>
    <InformationAlert variant="danger" message={list.errorMessage} />
    <DataTable
      className={tableStyles.regionDataTable} columns={columns} data={list.data.items} loading={list.loading}
      loadingText="Memuat ..." emptyTitle="Belum ada ..." emptyDescription="..." rowKey={(row) => row.id}
      onRowDoubleClick={openDetail} getRowTitle={() => "Klik dua kali untuk membuka detail"}
      pageNumber={pageNumber} pageSize={PAGE_SIZE} totalData={list.data.totalData} totalPage={list.data.totalPage || 1}
      onPageChange={setPageNumber} PaginationComponent={RegionPagination} sortLatestFirst={false}
    />
  </div>
  <ConfirmModal ... />
  <ToastStack toasts={toasts} onClose={closeToast} />
</div>
```

Impor gaya: `baseStyles` = `@/style/components/features/base-features/base-data-components.module.css`,
`tableStyles` = `@/style/administrator/region/administrator-region-table.module.css`,
`themeStyles` = `@/style/administrator/region/administrator-region-tokens.module.css`,
`hrStyles` = `@/style/hr/shared/hr-shared.module.css` (`formGrid`, `formFull`, `formNote`),
`panelStyles` = `@/style/hr/workforce-core/workforce-core.module.css` (`toolbarGroup`).
Halaman detail: `HrDetailPage` dan `HrDetailSection` dari `@/components/features/hr/shared/hr-detail` (skill
quilvian-finishing, `references/standar-halaman-detail.md`). `HrPanel` hanya untuk halaman lama yang belum dirapikan.

## 4. Kolom tabel

```jsx
{ key: "leave", header: "Cuti", minWidth: 200, render: (row) => (
  <div>
    <div className={tableStyles.primaryCell}>{row.leaveTypeName}</div>      {/* div, bukan span */}
    <div className={tableStyles.supportingCell}>{row.leaveRequestNumber}</div>
  </div>
) },
{ key: "status", header: "Status", minWidth: 170, render: (row) => <HrStatusBadge map={STATUS_MAP} code={row.requestStatus} /> },
{ key: "actions", header: "Aksi", minWidth: 160, render: (row) => (
  <div className={panelStyles.toolbarGroup}>{row.canCancel && canCancel ? <BaseButton size="sm" variant="secondary" ...>Batalkan</BaseButton> : null}</div>
) },
```

Peta status: `{ Draft: { status: "pending", label: "Draf" }, Approved: { status: "active", label: "Disetujui" }, ... }`
— kunci `status` hanya `active | inactive | pending | warning | info | danger`. Format nilai:
`formatDate`, `formatDateTime(value, fallback)`, `formatNumber(value, " hari")`, `todayInputValue`,
`daysUntil` dari `@/utils/hr/hr-display-utils`.

## 5. Modal form

```jsx
<ConfirmModal show={showForm} variant="info" modalClassName="region-confirm-modal-wide"
  title="Ajukan ..." message="" confirmLabel="Kirim ke Atasan" cancelLabel="Batal" loading={running}
  onConfirm={handleCreate} onCancel={() => setShowForm(false)} onHide={() => setShowForm(false)}>
  <p className={`${hrStyles.formNote} text-start`}>Penjelasan singkat + contoh rumah sakit.</p>
  <InformationAlert variant="danger" message={actionError} />
  <div className={`${hrStyles.formGrid} text-start`}>
    <BaseDateField field={{ name: "startDate", label: "Tanggal", required: true, min, max, description }} value={form.startDate} error={formErrors.startDate} onChange={changeField} />
    <BaseSelectField field={{ name: "type", label: "Jenis", required: true, placeholder: "Pilih ..." }} value={form.type} options={[{ value, label }]} loading={...} emptyText="..." error={...} onChange={changeField} />
    <BaseTimeField field={{ name: "startTime", label: "Jam Mulai", required: true }} value={form.startTime} onChange={changeField} />
    <div className={hrStyles.formFull}>
      <BaseTextAreaField field={{ name: "reason", label: "Alasan", required: true, rows: 3, maxLength: 1000, placeholder: "Contoh: ..." }} value={form.reason} error={formErrors.reason} onChange={changeField} />
    </div>
  </div>
</ConfirmModal>
```

- Semua `Base*Field` memanggil `onChange(name, value)`; tanggal `YYYY-MM-DD`, jam `HH:mm`.
- Pembatalan dengan alasan: `ConfirmModal requireReason reasonLabel reasonPlaceholder maxReasonLength`;
  `onConfirm(event, reason)`.
- Validasi di klien mengembalikan objek `{ field: "Pesan." }`; kirim hanya bila kosong.

## 6. Ruang kerja (pola ClinicalWorkspaceShell)

```jsx
<ClinicalPageHeader className={styles.pageHeader} title="..." description="...">{tombol}</ClinicalPageHeader>
<ClinicalWorkspaceShell className={styles.shell} navAriaLabel="..." summaryAriaLabel="..."
  header={<HeaderIdentitas />}
  leftNav={<ClinicalSectionNav title="..." items={[{ key, label, icon, badge }]} activeSection={...} onSelectSection={...} />}
  rightSummary={<PanelRingkasan />}>
  {isi}
</ClinicalWorkspaceShell>
```

- Status bagian/tab di URL (`?section=&tab=`) lewat `useSearchParams` + `router.replace(..., { scroll: false })`;
  nilai tidak dikenal jatuh ke bagian/tab pertama.
- Layar lama dipasang lewat `next/dynamic` per tab dan dibungkus kelas yang memadatkan Hero lewat
  `:global(.region-hero-card)` (lihat `src/style/self-services/self-service-workspace.module.css`).
- Konfigurasi bagian/tab/izin di satu berkas konstanta; tab dengan `permissions` disaring
  `decide(resource, action) === "allowed"`; bagian tanpa tab tersisa ikut hilang.

## 7. Route, redirect, menu

```jsx
// route dengan useSearchParams
export default function Page() { return (<Suspense fallback={null}><View /></Suspense>); }

// alamat lama → alamat baru
import { redirect } from "next/navigation";
export default function OldPage() { redirect("/self-services"); }
```

Menu (`menu-items.jsx`): butir puncak `{ label, key, icon: <RiUserLine className="fs-4" />, pathname }`;
butir berizin `requiredPermission: { resource: "MyPayslip", action: "Read" }`. Saat menghapus butir,
pastikan ikon yang diimpor masih dipakai di tempat lain.
