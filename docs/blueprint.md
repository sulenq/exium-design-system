# HRMS Base App — Architecture Blueprint & Principles

Dokumen ringkas untuk pegangan perencanaan produk, skema DB/API, dan eksekusi pengembangan HRMS modular berbasis repository `hrms-frontend` (Exium Design System).

---

## 1. Visi & Prinsip Utama

1. **Modular Base App:** Sistem inti harus ramping dan bisa dikonfigurasi per tenant/klien lewat _module flags_ (fitur tidak terpakai tidak muncul di sidebar maupun route).
2. **Quality Over Gimmicks:** Fokus pada keandalan kalkulasi, kecepatan UI, transparansi data, dan minim risiko human error — tanpa fitur pajangan/marketing gimmick.
3. **Siap Custom Feature Tanpa Merusak Core:** Jika satu klien butuh alur unik, fitur diisolasi di folder `custom/` dan masuk lewat registry/extension slot (dilarang `if (client === "X")` di dalam kode base).
4. **Vendor- & Hardware-Agnostic:** Siap menerima integrasi pihak ke-3 (mesin fingerprint/face scanner, bank disbursement, WA/email gateway, ERP/akuntansi, SSO, webhook) lewat adapter di backend dan UI konfigurasi/sync log generik di frontend.
5. **Single Source of Truth:** Setiap perubahan data karyawan (promosi/mutasi/resign) ber-`effective_from` dan langsung memengaruhi modul terkait (payroll, cuti, shift, akses) tanpa input ulang.
6. **Zero Silent Errors & Auditability:** Setiap kalkulasi kritis (payroll, pajak, lembur) punya live preview/breakdown, lock hasil otomatis, _delta comparison_ vs periode sebelumnya, dan snapshot immutable saat periode ditutup.

---

## 2. Mindmap Modul

```mermaid
flowchart LR
  HRMS["Modular HRMS Base App"]

  HRMS --> CORE["1. Core (Always On)"]
  CORE --> AUTH["Auth & Session"]
  CORE --> ORG["Organization & Master Data"]
  ORG --> ORG1["Cabang, Divisi, Jabatan/Level"]
  ORG --> ORG2["Employee Status, PTKP (code, label, annual_amount, ter_category)"]
  CORE --> EMP["Employee"]
  EMP --> EMP1["Profil & Data Dasar"]
  EMP --> EMP2["Policy Assignment (FK per modul + effective_from + Bulk Assign)"]
  EMP --> EMP3["Override Opsional per Karyawan"]
  EMP --> EMP4["Extension Slot Tabs (Documents, STR/SIP, Payroll, dll.)"]
  CORE --> SET["Settings & Permissions"]

  HRMS --> MOD["2. Optional Modules (Feature Flags)"]
  MOD --> ATT["Attendance & Shift"]
  ATT --> ATT1["Jadwal & Rotasi Shift (termasuk 24/7)"]
  ATT --> ATT2["Roster Matrix & Tukar Shift"]
  ATT --> ATT3["ScheduleCalendar (Month/Agenda + ContextPanel)"]
  ATT --> ATT4["Lembur & Denda Keterlambatan"]
  MOD --> LEAVE["Leave / Cuti"]
  LEAVE --> LEAVE1["Policy Cuti & Kuota Prorata"]
  LEAVE --> LEAVE2["Pengajuan & Approval"]
  MOD --> PAY["Payroll"]
  PAY --> PAY1["Komponen Gaji (Fixed / Persentase / Formula)"]
  PAY --> PAY2["Skema/Struktur Gaji (bundle komponen)"]
  PAY --> PAY3["Run Payroll (Batch Topo Sort, Delta, Lock Badge F)"]
  PAY --> PAY4["Immutable Snapshot saat Close Period"]
  PAY --> PAY5["Slip Gaji (PrintLayout)"]
  MOD --> FORM["Formula Engine & Lookup"]
  FORM --> FORM1["FormulaBuilder (AST, Excel VLOOKUP, BRACKET_PROGRESSIVE)"]
  FORM --> FORM2["Variables (Whitelist BE dari DB entitas/karyawan)"]
  FORM --> FORM3["Lookup Tables: master (read-only) + custom (prefix lookup_table_)"]
  MOD --> MORE["Next Modules"]
  MORE --> MORE1["Documents & Expiry Reminder (PKWT, STR/SIP)"]
  MORE --> MORE2["Performance / KPI / Komisi"]
  MORE --> MORE3["Recruitment"]

  HRMS --> EXT["3. Extensibility & Integrations"]
  EXT --> CUST["Custom Client Features (src/features/custom/* via registry)"]
  EXT --> INT["3rd-Party API & Hardware Adapters"]
  INT --> INT1["Connected Hardware (Fingerprint / Face Scanner)"]
  INT --> INT2["API & Webhook + Sync Logs"]
  INT --> INT3["Bank Disbursement, WA/Email Gateway, ERP, SSO"]
```

---

## 3. Referensi Produk & Benchmark

| Sumber                                 | Prinsip / Pelajaran yang Diambil                                                                                                                                      |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **HRMS Rumah Sakit (pengalaman real)** | _Stress-test_ domain tersulit: shift 24/7 & rotasi, _on-call_, kerja hari libur, tukar shift, jasa medis/uang jaga malam, dokumen ber-masa berlaku (STR/SIP/PKWT).    |
| **Mekari Talenta**                     | Kepatuhan & kebiasaan HR Indonesia: PPh 21 TER & Pasal 17, BPJS, `effective_from` pada tarif/kebijakan, penanda `F` + lock kolom hasil formula saat Run Payroll.      |
| **Frappe HR** _(open source)_          | Skema data bersih & battle-tested: `Salary Component` (formula-based), `Salary Structure` → di-assign ke karyawan, `Leave Allocation`, `Shift Type`, `Payroll Entry`. |
| **Gusto / Deel**                       | UX _Run Payroll_ yang tenang & aman: perbandingan _delta_ vs bulan lalu, review anomali sebelum finalisasi/lock, preview slip gaji.                                   |
| **Rippling**                           | _Employee Graph_: 1 mutasi karyawan (dengan tanggal efektif) mengalir otomatis ke seluruh modul tanpa duplikasi data.                                                 |
| **Linear**                             | Kualitas interaksi: UI cepat, tenang, _keyboard-first_, navigasi `ContextPanel` responsif tanpa noise visual.                                                         |

---

## 4. Arsitektur Modular Frontend

### 4.1 Struktur `src/features/`

- **Core (selalu aktif):** `auth`, `settings`, `organization`, `employee`
- **Modul opsional (dikontrol _module flags_):** `attendance`, `leave`, `payroll`, `formula`, `documents`, `performance`, `recruitment`, `integration`
- **Shared lintas fitur:** `features/shared/` (mis. `EmployeeSelect`, badge status, filter umum)
- **Custom klien (opsional):** `features/custom/<feature-or-client>/` (didaftarkan via registry/slot)

### 4.2 Aturan Ketergantungan

- `src/design-system/` **dilarang** import dari `src/features/`.
- Antar-modul hanya boleh berkomunikasi melalui public API (`index.ts`, service/query bersama, atau kontrak variabel/lookup di `FormulaBuilder`) — bukan import file internal modul lain.
- Sidebar dan route guard membaca _module flags_ dari config tenant/session API.
- _Extension points_ memakai pola registry/slot (misalnya tab profil karyawan: tab core + tab tambahan dari modul aktif/custom).

### 4.3 Integrasi Pihak ke-3 & Hardware

- Fondasi UI sudah tersedia di `src/features/settings/pages/integration/` (`connected-hardware`, `api-webhook`, `active-session`).
- Frontend tetap _vendor-agnostic_: cukup kelola daftar device/integrasi, kredensial/endpoint, status koneksi, tombol _Test / Sync_, dan log webhook/sync.
- Protokol spesifik vendor (mesin absensi, bank API, WA/email gateway, ERP, SSO) diisolasi di belakang adapter backend.

---

## 5. Keputusan Desain yang Sudah Dikunci

### 5.1 Direct Policy Assignment (Bukan Rule Eligibility Kompleks)

- **Tidak perlu** mengisi rumus di form Tambah Karyawan.
- Di MVP–menengah, **hindari** rule eligibility dinamis dengan `priority` / _first-match_ karena rawan bentrok dan sulit di-debug.
- Setiap karyawan di-pair ke **1 skema aktif per modul** (FK ber-`effective_from` / `effective_to`):
  - `payroll_structure_id` (membungkus sekumpulan komponen gaji, bukan assign 15 rumus satu-satu)
  - `overtime_policy_id`
  - `leave_policy_id`
  - `attendance_policy_id` _(opsional)_
- Saat tambah karyawan baru, otomatis terisi _default policy_.
- Untuk perubahan massal, **wajib** sediakan **Bulk Assign** di halaman detail policy dengan filter (`Cabang`, `Divisi`, `Level`, `Status`).
- Pengecualian untuk 1–2 karyawan cukup memakai **override opsional** di profil karyawan tersebut (tidak perlu bikin skema baru untuk 1 orang).

### 5.2 Formula Engine & Pure Excel Lookup Tables

- `FormulaBuilder` tetap **100% domain-agnostic** (murni menghitung angka, **tanpa `eval`**).
- **Syntax `VLOOKUP` 1:1 dengan Excel** (tanpa `table.mode`, tanpa `min`/`max` ganda):
  - `VLOOKUP(lookupValue, "tableId", [columnKey], [rangeLookup])`
    - `rangeLookup = true` _(default)_ → urutkan `key` angka ascending, ambil baris terbesar dengan `key <= lookupValue`.
    - `rangeLookup = false` → kecocokan persis `key == lookupValue`.
  - `BRACKET_PROGRESSIVE("tableId", value, [columnKey])` → kalkulasi kumulatif berlapis; batas atas tiap lapisan otomatis dari `key` baris berikutnya (baris terakhir sampai `+∞`).
- **Tampilan UI `key`-first** di seluruh panel (`Palette`, `Autocomplete`, `Legend`, `Input Simulasi`) agar cocok 1:1 dengan teks rumus; `Rincian Rumus` (`Formula Breakdown`) murni `mono`, deduplikasi variabel, dan format angka lokal (`id-ID`).

### 5.3 Pemisahan `variables` vs `master_*` vs `lookup_table_*`

| Konsep                   | Contoh                                                                                                            | Asal di DB                                                                                                                      | Sifat                                                                                                                                         |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **`variables`**          | `base_salary`, `worked_days`, `overtime_hours`, `ptkp_amount`, `ter_category`                                     | Tabel entitas/transaksi asli (`employees`, `attendances`, `employee_leaves`, `master_ptkp`) untuk **1 karyawan**                | Daftar di-whitelist di kode BE per modul (tidak boleh query sembarang kolom DB).                                                              |
| **Master Data**          | `master_ptkp` (`id`, `code`, `label`, `annual_amount`, `ter_category`), `employee_status`, `master_grade`         | Tabel SQL permanen dengan FK ketat                                                                                              | Dipakai sebagai opsi dropdown profil karyawan; bisa diadaptasi read-only ke `lookupTables` bila perlu; edit di route masternya sendiri.       |
| **Custom Lookup Tables** | `lookup_table_pph21_ter`, `lookup_table_pph21_progresif`, `lookup_table_denda_telat`, `lookup_table_komisi_sales` | Record di **1 tabel generik** `formula_lookup_tables` (`code`, `label`, `key_label`, `value_columns`, `rows`, `effective_from`) | **Wajib prefix `lookup_table_`** agar bebas dikelola user tanpa risiko bentrok ID dengan master data; edit di route _Master Tabel Referensi_. |

- Di dalam `FormulaBuilder`, tab **Tabel Referensi** selalu **read-only** (dengan slot pintasan `lookupTablesAction` ke route pengelolaannya).
- Jangan membuat 2 tabel PTKP terpisah: cukup 1 `master_ptkp` (`id`, `code`, `label`, `annual_amount`, `ter_category`, `effective_from`).

### 5.4 Run Payroll & Snapshot

1. Ambil skema aktif karyawan per periode (`effective_from` / `effective_to`).
2. Siapkan `variables` dari DB + `lookupTables` yang berlaku pada tanggal cutoff.
3. Evaluasi batch berurutan secara _topological sort_ (`evaluateFormulaBatch` — deteksi circular dependency otomatis).
4. Tandai nominal hasil rumus dengan badge **`F`** & lock (override manual harus eksplisit + masuk audit log).
5. Tampilkan **delta vs periode sebelumnya** dan review anomali sebelum finalisasi.
6. Saat periode ditutup (_close period_), simpan **immutable snapshot** string rumus + baris tabel referensi yang digunakan (`createFormulaSnapshot`) supaya slip gaji lama tidak berubah saat regulasi/rumus baru diterbitkan.

### 5.5 Pola UX Navigasi Detail (ContextPanel vs Modal)

- **Default detail/list cepat (Desktop & Mobile):** gunakan `ContextPanel` global di `CommonAppShell2`:
  - Mendukung override dinamis per pemanggilan `open(content, { maxW, variant })` (`"push" | "overlay"`).
  - Mendukung navigasi stack: `open()`, `push()`, `back()`, `canGoBack` + otomatis menampilkan `BackButton` di header.
  - Sinkron dengan `window.history.pushState` / `popstate` (tombol **Back** browser/HP mundur 1 level di dalam panel) dan auto-close aman saat pindah route.
- **Modal:** khusus form create/edit yang besar atau konfirmasi destruktif.

### 5.6 Pola i18n & Kode

- Key generik wajib di `action.*` / `common.*` (mis. `action.fullscreen`, `action.exit_fullscreen`, `action.undo`, `action.redo`, `action.sign_out`, `action.select`, `action.close`, `action.search`, `action.clear`, `action.retry`, `action.reset`, `common.settings`, `common.system`, `common.more_count`) — jangan diduplikasi di namespace fitur.
- Prettier terinstall di `devDependencies` dan masuk ke `pnpm verify` (`format:check && lint && typecheck && test`).

---

## 6. Kesiapan Repo `hrms-frontend` Saat Ini

- **Stack:** React 19, TypeScript, Vite, Chakra UI v3, Zustand v5, React Hook Form + Zod, TanStack Router & Query, Paraglide JS (`id`/`en`), Vitest, Prettier.
- **Komponen kunci yang sudah matang:**
  - `FormulaBuilder` + `FormulaLookupTableEditor` + engine (`tokenizer`, `parser`, `validator`, `evaluator`, `runner`, `hint`, 21/21 unit test lulus).
  - `ScheduleCalendar` (`Month` & `Agenda`, multi-day `endDate`, `startTime`/`endTime`, `description`, `weekStartsOn`, klik sel tanggal/badge/`+N lainnya` terintegrasi `ContextPanel`, `isLoading`).
  - `ContextPanel` (terpasang di `CommonAppShell2`, stack + history + dynamic `maxW`/`variant`).
  - `DataViewTable` (batch actions, sorting, pagination, row context menu), `HierarchyView`, `Timeline`, `StatGrid`, `PrintLayout`, `SignaturePad`, `CameraCapture`, `CodeScanner`, `RichTextEditor`, 10+ chart, `Map`, `Floorplan`.
- **Komponen yang baiknya dibuat sambil jalan di fase app (bukan blocker):**
  - _Filter Bar / Active Filter Chips_ di atas `DataViewTable`
  - _Shift Roster / Attendance Matrix_ (baris = karyawan, kolom = tanggal 1–31)
  - _Excel/CSV Import Wizard_ (upload → mapping kolom → preview error)
  - Verifikasi mode _date range_ pada `DatePicker`
- **Catatan non-blocker:** masih ada kegagalan test lama di suite Vitest penuh (seperti `chakra-system.contrast.test.ts` & `registry.smoke.test.tsx`) yang perlu dirapikan terpisah.

---

## 7. Urutan Build MVP yang Disarankan

1. **Pondasi & Master Data:** module flags/nav registry, _Organization_ (Cabang, Divisi, Jabatan/Level), _Employee Status_, _PTKP_ (`code`, `label`, `annual_amount`, `ter_category`).
2. **Data Karyawan:** list (`DataViewTable` + Bulk Assign policy), form tambah/edit karyawan (FK ke master + default policy), detail profil dengan extension slot tabs.
3. **Skema & Rumus Dinamis:** _Master Tabel Referensi_ (`lookup_table_*`), _Komponen Gaji_ (`Fixed` / `Percentage` / `Formula`), _Struktur Gaji_, _Skema Lembur_, _Skema Cuti_.
4. **Operasional Harian:** _Shift & Attendance_ (`ScheduleCalendar` + Roster Matrix), _Cuti & Approval_, _Dokumen & Expiry Reminder_.
5. **Run Payroll:** batch eval berurutan, badge `F` + lock/override audit log, _delta_ vs bulan lalu, close period snapshot, dan cetak slip gaji (`PrintLayout`).

---

## 8. Poin untuk Dirancang Lanjut (Diskusi Produk / BE)

- **Multi-tenancy:** strategi isolasi tenant (schema/DB/row-level) dan bentuk response _module flags_.
- **Approval Workflow Engine:** apakah linear tetap (atasan → HR) atau dynamic multi-step builder per modul.
- **Kontrak API / Swagger:** skema final `employees`, `policies`, `payroll_components`, `payroll_structures`, `formula_lookup_tables`, `payroll_runs`, dan `payroll_snapshots`.
- **Kebijakan Override & Retroactive Payroll:** cara menangani koreksi absensi/promosi mundur (_rapel_) setelah payroll bulan sebelumnya di-close.
- **Compliance Tambahan:** aturan pembulatan BPJS/PPh 21, cetak bukti potong tahunan (1721-A1), dan export format bank.
