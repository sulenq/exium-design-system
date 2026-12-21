---
trigger: always_on
---

# Design System Rules

Wajib dipatuhi untuk semua kode di `src/`. Aturan mengalahkan contoh jika bentrok.

## 1. Kode & JSX
- Semua prop pakai curly bracket: `value={"foo"}`, `primary={true}`.
- Import dalam `src/` wajib `@/` alias (tanpa relative path).
- Komentar section di komponen: `// Contexts`, `// Stores`, `// States`, `// Derived Values`, `// Handlers`.
- Cek array kosong pakai `isEmptyArray(arr)` (`@/shared/utils/data/array`), bukan `.length === 0`.
- Jangan tulis prop yang nilainya sama dengan default (misal `VStack`/`HStack` default `align={"stretch"}`, `gap={0}`).
- Conditional JSX hanya `&&` atau early return (ternary hanya untuk nilai variabel/prop di luar JSX).
- Jangan pakai `truncate` — pakai `P`/`Heading` dengan `lineClamp`.
- Jangan awali `placeholder`/`helperText` dengan `"contoh:"`.
- Jangan ubah UI yang sudah dibuat user tanpa diminta eksplisit.

## 2. Theme, Color Palette & Spacing
- **DILARANG** `colorPalette={"gray"}` — selalu pakai **`neutral`** (`colorPalette={"neutral"}`).
- Spacing (`p`, `px`, `py`, `m`, `gap`, dll.) wajib **numeric scale** 4px (`1`, `2`, `3`, `4`, `6`, `8`, ...). String t-shirt (`xs`, `sm`, `md`, `lg`) hanya untuk prop `size`.
- Jangan kecilkan `size` `Button`/`IconButton`/`AppIcon`/`Badge` kecuali diminta eksplisit; jangan tulis `fontSize={"md"}`.
- Kolom/sel berisi `Badge` rata `"start"`.
- Semua input (`Input`, `NumberInput`, `SearchInput`, `Select`, `Field`, dll.) `w={"full"}` di form/container.
- Theme store: `useThemeStore` (`@/design-system/stores/theme-store`).
- Ikon: Phosphor/Lucide lewat `<AppIcon icon={...} />`.

## 3. Form & Overlay
- Form: React Hook Form + Zod (`{...register("field")}`), submit via `<VStack as={"form"} onSubmit={...}>` + `<Button type={"submit"}>`. OTP/PinInput submit otomatis di `onValueComplete`.
- Overlay (`Modal`, `Dialog`, `Drawer`, `FocusAlert`, dll.) wajib dikontrol via `usePopDisclosure` (`@/design-system/components/overlay/hooks/use-pop-disclosure`), bukan `useState` lokal.
- `modalKey` wajib **unik per item** (misal `` `layer-edit-${item.id}` ``).
- **Nested overlay wajib prefix parent dengan titik (`.`):** `` modalKey={`${modalKey}.confirm-delete`} `` (dilarang berdiri sendiri agar parent tidak unmount).

## 4. Data, API, Tabel & Loading
- Pakai response asli backend; dummy data hanya fallback jika endpoint belum ada/404 **dan** `isDummyDataEnabled()` true.
- Proxy WMS wajib lewat `buildWmsProxyUrl()` (`@/shared/utils/url/wms-proxy.utils`).
- Tabel/DataList: wajib 1 `useMemo` implicit return berisi `{ headers, items, batchActions, itemActions }`.
- `isLoading`: tampilkan `<Skeleton />`. `isFetching`: tabel tetap tampil + overlay `<Loader size={"md"} />` (`bg={"bg.canvas/50"}`).
