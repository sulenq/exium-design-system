# Daftar Copy-Paste ke Repo Design System (Catatan Pribadi)

Pegangan cepat kalau perlu copy-paste manual antar **`exium-design-system`** dan repo app (`exium-hr-web`, dll.).

---

## 1. Wajib Copy (UI Kit Murni)

Copy-paste 1:1 — aman untuk semua project:

- [ ] `src/design-system/`
  - **Skip:** `src/design-system/constants/_meta.ts` _(isi branding produk seperti `"Karya by Exium"` & URL)_
- [ ] `translations/ds/` (`id.json`, `en.json`)
- [ ] `project.inlang/settings.json` _(cek `locales` / `baseLocale` kalau beda)_

### File `src/shared/` yang dipakai `src/design-system/`

- [ ] `src/shared/constants/styles.ts`
- [ ] `src/shared/constants/paths.ts`
- [ ] `src/shared/hooks/use-device-capability.ts`
- [ ] `src/shared/hooks/use-first-mount-effect.ts`
- [ ] `src/shared/hooks/use-object-url.ts`
- [ ] `src/shared/libs/i18n/index.ts`
- [ ] `src/shared/libs/i18n/locale-provider.tsx`
- [ ] `src/shared/libs/i18n/translation.type.ts`
- [ ] `src/shared/types/nav.type.ts`
- [ ] `src/shared/types/common-response.type.ts`
- [ ] `src/shared/types/recent-nav.type.ts`
- [ ] `src/shared/types/device-capability.type.ts`
- [ ] `src/shared/utils/client/device-capability.utils.ts`
- [ ] `src/shared/utils/client/navigation.ts`
- [ ] `src/shared/utils/data/array.ts`
- [ ] `src/shared/utils/data/file.ts`
- [ ] `src/shared/utils/dom/dispatch-native-input-event.ts`
- [ ] `src/shared/utils/dom/text-truncation.utils.ts`
- [ ] `src/shared/utils/formatter/byte.formatter.ts`
- [ ] `src/shared/utils/formatter/date.formatter.ts`
- [ ] `src/shared/utils/formatter/number.formatter.ts`
- [ ] `src/shared/utils/navigation/nav-flag.utils.ts` _(+ `nav-flag.utils.test.ts`)_
- [ ] `src/shared/utils/navigation/recent-nav.utils.ts`
- [ ] `src/shared/utils/style/color.ts` _(+ `color.test.ts`)_
- [ ] `src/shared/utils/url/url.utils.ts`
- [ ] `src/shared/utils/user/user-session.utils.ts`
- [ ] `src/shared/utils/unit/convert-unit.ts`
- [ ] `src/shared/utils/unit/unit-i18n.ts`

### Aset Statis Netral (Opsional)

- [ ] `public/assets/images/base_map_styles/`
- [ ] `public/assets/images/signin-cover.jpg`

---

## 2. Ikut Copy (Fitur Template / Starter App)

Folder ini **sudah 100% bebas domain HR/ESS** — aman di-copy utuh ke `exium-design-system`:

- [ ] `src/features/auth/` _(`user-profile-menu.tsx` sudah pakai prop optional `profilePath`, tidak hardcode `/ess/profile` lagi)_
- [ ] `src/features/branding/`
- [ ] `src/features/design-system-docs/`
- [ ] `src/features/notification/` _(sudah self-contained dengan `demo-inbox.constant.ts`, tidak lagi bergantung ke `src/shared/constants/dummy-data/`)_
- [ ] `src/features/settings/`
- [ ] `src/features/shared/` _(sudah bersih dari `hr-app-shell` & `ess-app-shell`; isinya sekarang cuma komponen generik: `page-title`, `stat-card`, `detail-section-card`, `flagged-route-guard`, `role-filter.select`, `status-filter.select`, `user-role.badge`)_

---

## 3. Jangan Copy ke DS (Khusus Domain App)

- `src/features/hr/` _(termasuk `hr.app-shell.tsx`)_
- `src/features/ess/` _(termasuk `ess.app-shell.tsx`)_
- `translations/app/` _(string domain HR/ESS — aman tidak tertimpa saat copy `translations/ds/`)_
- `src/routes/` _(routing & halaman app)_
- `src/shared/constants/hr.*.ts`, `src/shared/constants/ess.*.ts`, `src/shared/constants/dummy-data/`
- `src/design-system/constants/_meta.ts`
- `.env`

> **Catatan sisa coupling lama di shell:** `common-app-shell-2.tsx` masih punya import fallback nav (`app.navs.ts`, `app.nav-groups.ts`, `ess.navs.ts`, `ess.nav-groups.ts`, `app-navs.type.ts`). Jangan timpa file nav app kalau cuma mau update shell.

---

## 4. Setelah Copy-Paste, Jalankan Ini

```bash
pnpm run i18n:compile
pnpm run verify
```
