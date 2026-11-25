# Peta Kode Quilvian

Workspace: `C:\Users\Admin\Documents\Quilvian\Qulvian` (bukan repo git; tiap subfolder repo sendiri).

| Folder | Isi |
| --- | --- |
| `QuilvianSystemFrontendDev/` | Next.js 16 App Router, JavaScript/JSX, Redux Toolkit, Axios, React Bootstrap. Branch pengguna biasanya `HamzahV2` |
| `NewQuilvianSystemBackend/` | ASP.NET Core .NET 9, EF Core 9, PostgreSQL. Branch pengguna biasanya `MHamzah` |
| `NewQuilvianSystemBackend/docs/module-blueprints/<modul>/` | Dokumen modul: keputusan, kontrak, roadmap lama, `docs/` (`PLANNING_*.md`, `plan-repair/plan-repair-NNN-*.md`, issue lama) |
| `QuilvianSystemFrontendDev/test-with-agy/` | Satu-satunya tempat skrip uji browser dan screenshot (di-gitignore) |
| `QuilvianEngineeringSkills/` | Suite skill lama (opsional); `agents/rules/frontend/tools/check-css-usage.mjs` tetap berguna |
| `my-skills-quilvian/Antigravity/` | Skill alur kerja cepat ini (edisi Google Antigravity) |

## Frontend — dari URL ke API

```text
src/app/<rute>/page.jsx           route tipis; (dashboard) = route group, tidak masuk URL
  → src/components/view/<domain>/<fitur>-view.jsx      komposisi layar
    → src/lib/hooks/<domain>/use-*.js(x)                 pengendali data
      → src/lib/services/<domain>/*-service.js           panggilan Axios (InstanceAxios, base /api)
        → backend /api/v1/...
```

| Kebutuhan | Lokasi |
| --- | --- |
| Menu sidebar | `src/utils/menu-sidebar/menu-items.jsx` (CRLF, ±6000 baris; butir: `label`, `key`, `icon`, `pathname`, `requiredPermission`) |
| Penyaring menu | `src/utils/menu-sidebar/permission/filter-menu-items-by-permission.jsx`, `role/filter-menu-items-by-role.jsx`, dipakai `components/features/left-sidebar/left-sidebar-items-virtualized.jsx` |
| Panel profil kanan | `src/components/view/settings/sidebar-profile/user-profile-sidebar.jsx` (dibuka tombol `aria-label="Buka profil pengguna"` di `components/features/navbars/navbars.jsx`) |
| Redirect | `next.config.js` → `redirects()`; middleware `src/proxy.js` (rute publik) |
| Izin di layar | `lib/hooks/auth/use-permission.jsx` (`usePermission`, `useEffectivePermissions`), `lib/hooks/hr/use-hr-remote-data.js` (`useStrictPermissions`) |
| Konteks pegawai login | `lib/hooks/hr/self-service/use-human-resource-context.jsx` → `GET self-services/human-resource/context` (nama, NIP `workforceProfileCode`, jabatan, unit, atasan, `workforceProfileId`) |
| Status presensi hari ini | `lib/hooks/hr/self-service/use-attendance-capture.jsx` (`todaySummary.state.label`) |
| Layanan mandiri HR | `lib/services/hr/employee-self-service.js`; layar di `components/view/self-services/human-resource/*` |
| Ruang Kerja Saya | `/self-services` — `components/view/self-services/workspace/*`, konfigurasi tab `lib/constants/self-services/self-service-workspace-constants.js` |
| Shell ruang kerja | `components/ui/clinical-workspace/` (`ClinicalWorkspaceShell`, `ClinicalSectionNav`, `ClinicalPageHeader`) dipakai rawat inap, IGD, HD, Ruang Kerja Saya |
| Base component | `components/features/base-features/` (Hero, DataTable, ConfirmModal, base-form-control, SummaryGrid, StatusBadge, InformationAlert, ToastStack, BaseButton) |
| Unit test | `tests/unit/*.test.mjs` (`node:test`, banyak yang membaca isi berkas sumber) |

## Backend — dari endpoint ke aturan

| Kebutuhan | Lokasi |
| --- | --- |
| Controller layanan mandiri | `Areas/SelfServices/HumanResource/Controllers/*SelfServiceController.cs` (`ControllerName = "My..."`) |
| Controller korporat HR | `Areas/Corporate/HumanResource/<Submodul>/Controllers` |
| DTO | `Areas/.../<Submodul>/DTOs/*Dtos.cs` |
| Aturan & pesan validasi | `Areas/.../<Submodul>/Services/*Service.cs` (cari `Fail(`, `Errors.Add(`) |
| Nilai status | `Areas/.../<Submodul>/Constants/*ValueConstants.cs` |
| Konteks pengguna HR | `Shared/HumanResource/Services/HumanResourceContextService.cs`, DTO `Shared/HumanResource/DTOs/HumanResourceUserContextDto.cs` |
| Izin | `[AccessController(ControllerName=...)]` + `[AccessPermission(Resource, Action)]`; diberikan admin lewat layar **Akses Role** (per Departemen × Jabatan) |

Perintah cepat di PowerShell Windows:

```powershell
# endpoint sebuah controller
Select-String -Path <Controller>.cs -Pattern 'Route\("|\[Tags|Http(Get|Post|Put|Patch|Delete)|AccessPermission\('
# DTO
git -C NewQuilvianSystemBackend grep -n "class <NamaDto>\b" -- "Areas" "Shared"
# siapa memanggil fungsi service frontend
git -C QuilvianSystemFrontendDev grep -n "namaFungsi" -- "src"
```

## Server lokal pengguna

| Port | Proses | Sikap |
| --- | --- | --- |
| 3000 | `next dev` frontend milik pengguna | Boleh dipakai untuk uji (hot reload); jangan dimatikan |
| 7184 / 5107 | Backend `bin\Debug\net9.0` milik pengguna | Boleh dipakai; minta izin sebelum menyalakan backend sendiri (DB dev bersama) |
