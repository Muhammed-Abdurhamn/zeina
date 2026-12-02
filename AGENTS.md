This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Figma → code rules

Stack: Expo SDK 58, React Native 0.88, React 19.3, Expo Router (typed routes), React Compiler on, Metro bundler, TypeScript strict, **NativeWind 4 (Tailwind 3)**. Path alias `@/*` → `src/*`, `@/assets/*` → `assets/*`. Light mode only (`userInterfaceStyle: light`).

Design source: Figma file `e5kxp311PQgumAGHVZesrI`, page "Website" = the Ziena customer app (390×844 frames named `V3 · …`). Page "Margins Development" is an unrelated marketing site.

### Tokens — `src/constants/theme.ts` (only source of truth)
`tailwind.config.ts` imports it and generates classes (camelCase keys → kebab classes). Never hardcode hex in components.
- `Colors` → `bg-/text-/border-`: `cocoa` (text), `cocoa-soft` (secondary text), `caramel` (primary), `caramel-dark`, `sand`, `nude`, `cream`, `white`, `line` (dividers). New Figma color → add to `Colors`.
- `Fonts` → `font-outfit` (400), `font-outfit-medium` (500), `font-outfit-semibold` (600), `font-jakarta-semibold`. RN has no weight→file mapping: pick the family class, never `font-bold`. New weight → add to `Fonts` **and** `useFonts` in `src/app/_layout.tsx` (`@expo-google-fonts/*`).
- `TextStyles` → size+line-height+tracking classes matching Figma styles: `text-display 32/38`, `text-title 24/30`, `text-heading 18/24`, `text-price 18/22`, `text-body 14/20`, `text-body-s 12/17`, `text-label 14/18`, `text-label-s 12/16`, `text-label-l 15/20`. Figma `V3/Label S` → `font-outfit-medium text-label-s`.
- Spacing/radius: Tailwind default scale (1 unit = 4px; `inlineRem: 16` in `metro.config.js` keeps it equal on native). Off-scale Figma values → arbitrary (`px-[18px]`, `rounded-t-[32px]`).
- Raw values for non-style props (e.g. `tintColor`): `import { Colors } from '@/constants/theme'`.

### Components — `src/components/`
Function components, named exports, styled with `className`. Reuse before creating:
- `app-tabs.tsx` — custom caramel bottom bar (Figma `V3 / Bottom Bar`), headless `expo-router/ui` Tabs, same on iOS/Android/web.
- `screen.tsx` — `Screen`: white page with top/bottom safe-area padding. Wrap every non-tab screen.
- `icon.tsx` — `Icon name="globe-16" color?`: Figma icon registry (svg, glyph size, box size). New icon → download SVG to `assets/images/icons/`, add a row.
- `button.tsx` — `Button` 54pt pill: `variant` `primary` (caramel) | `outline` (sand border), `leftIcon`/`rightIcon`, `disabled`.
- `back-button.tsx` — 44pt cream circle + chevron, `router.back()`.
- `placeholder-screen.tsx` — stand-in for screens not built yet.
- `chip.tsx` — `Chip label active? icon? tone?` filter pill (caramel active, cream/white inactive).
- `header.tsx` — `Header title right?` back · centered title · 44pt right slot.
- `footer-bar.tsx` — `FooterBar title subtitle action onPress` sticky caramel bar + cream CTA.
- `booking-steps.tsx` — `BookingSteps current` 4-step progress (Services/Time/Details/Pay).
- `src/hooks/create-store.ts` — `createStore(init)` tiny shared-state module (`use/set/reset`).
- `Screen tab` on tab screens (the tab bar covers the bottom inset).
- Two-tone headings: `<Text className="font-outfit-semibold text-display text-cocoa">{'Create your\n'}<Text className="text-caramel">account</Text></Text>`.
Platform variants via file suffix (`x.tsx` / `x.web.tsx`) only when behavior truly differs. No Storybook.

### Styling
- NativeWind `className` first. `style` only for runtime values (safe-area insets, computed sizes) and for third-party components that don't take `className` (e.g. `expo-image` → `style`). No StyleSheet for new code, no styled-components.
- `src/global.css` = Tailwind directives only; imported once in `src/app/_layout.tsx`.
- Figma auto-layout → flex classes (`flex-row`, `gap-*`, `p-*`, `items-*`). Drop Figma absolute x/y unless the element truly overlays.
- Safe area: `useSafeAreaInsets()` from `react-native-safe-area-context`.
- Pressed state: `active:opacity-70` on `Pressable`.

### Assets
- Stored in `assets/images/`, grouped by feature subfolder (e.g. `tabIcons/`). PNG photos: provide `@2x`/`@3x`.
- Reference with `require('@/assets/images/...')`, render with `expo-image` `<Image>` (also renders SVG — no `react-native-svg` installed, don't add it).
- Download every Figma asset into `assets/images/<feature>/`; never ship Figma temp URLs. No CDN.

### Icons
- Figma icons are single-color stroke SVGs: download to `assets/images/<feature>/kebab-name.svg`, render with `expo-image` at the SVG's own width/height, recolor with `tintColor={Colors.x}` (works iOS/Android/web).
- `expo-symbols` `SymbolView` only when the design uses a system symbol.

### Structure
- `src/app/` routes only. Root `_layout.tsx` loads fonts, hides splash, renders a headerless `Stack`.
  - `index.tsx` = splash (`/`) → `/welcome`.
  - `(onboarding)/` welcome → sign-up → verify-otp → personalise → `/home`.
  - `(tabs)/` (`_layout` renders `AppTabs`): `home`, `explore/` (own Stack: `index`, `last-minute`), `bookings`, `saved`, `profile`. New tab → add to `TABS` in `app-tabs.tsx`.
  - Root stack: `search`, `map`, `filters` (transparentModal sheet).
  - `(booking)/` provider → service → book → details → review → sent (no tab bar). Draft lives in `src/hooks/use-booking.ts` (`booking.use()/set()`, `totals()`); `src/data/booking.ts` mock catalog.
- **Database:** `src/data/db.json` is the seed; `src/data/db.ts` is the live DB. Mutate only via its CRUD: `insert(table,row)`, `update(table,id,patch)`, `remove(table,id)`, `get`, `list(table, where)`, `set(key, patch)` for non-table values (`session`, `wedding`, `team`). Every mutation notifies subscribers and persists the whole snapshot (`src/data/storage.ts`: localStorage on web, `expo-file-system` document file on native). `hydrate()` runs on the splash; `resetDb()` (Profile → Edit profile → Reset demo data) drops back to the seed. Bump `version` in db.json when the seed shape changes so stale snapshots are discarded. Components that render mutable tables call `useDb()` or `useSession()` so they re-render.
- **Session:** `useSession()` (src/hooks/use-session.ts) derives `{ user, saved, savedServices, bookings, reviews, notifications, children, boards, tickets, activity }` from `db.session.userId`. Write helpers live there too (`signIn/signOut`, `updateUser`, `toggleSavedProvider/Service`, `addBooking/updateBooking`, `addReview` (rolls into provider rating), `addActivity/addPoints/addWallet`, `markRead/markAllRead/notify`). Booking draft: `src/hooks/use-booking.ts` (`startBooking`, `rescheduleBooking` → `placeBooking()` inserts or updates and writes wallet/points/activity/notification).
- Test account: `+20 100 000 0000` / `nour@ziena.app`, OTP `123456`. Photo keys in JSON → `src/data/photos.ts`.
- **State rule:** export a **named `useX` hook** per store — React Compiler only treats `useX()` identifiers as hooks, `store.use()` gets memoized away and breaks hook order. Never mutate the DB during render. `(tabs)`, `(booking)`, `(experiences)`, `(account)` layouts `<Redirect>` to `/welcome` without a user; root-level modals (`cancel`, `filters`) must guard for a missing row themselves.
- Small CRUD forms use `src/components/field.tsx`; routes: `/child` (family profile), `/board` (inspiration board), `/ticket` (support), `/edit-profile`.
- No backend yet: auth, OTP, social sign-in, saved interests are stubbed and marked `ponytail:`.
- **Map:** `src/app/map.tsx` renders `src/components/leaflet-map(.web).tsx` — a self-contained Leaflet + OpenStreetMap page (`leaflet-html.ts`, no API key) in `react-native-webview` on native and an `<iframe srcdoc>` on web; marker taps post `ZIENA_SELECT:<id>` back. Chrome in `map-overlay.tsx`. Provider `lat/lng` + `db.home` + `db.areas` live in db.json.
- **CI:** `.github/workflows/android.yml` builds a standalone release APK on push to `main` (prebuild + Gradle on the runner, debug-signed) → workflow artifact + GitHub Release `android-<run>`. Native changes (plugins, new native modules) are picked up automatically because `android/` is generated in CI.
- App uses a **dev build** (`expo-dev-client`, `eas build --profile development`), not Expo Go: `plugins/with-transparent-nav-bar.js` makes the Android 3-button nav bar transparent so sticky footers draw behind it. Android package `com.ziena.app`.
- `src/components/` UI, `src/constants/` tokens. Photos in `assets/images/photos/`, icons in `assets/images/icons/`.
- Finish with `npx expo lint` and `npx tsc --noEmit`.
