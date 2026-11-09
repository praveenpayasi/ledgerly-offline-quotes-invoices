# Build result - Ledgerly 1.0.0

What was actually run to produce this source package, with real outcomes. Nothing in
this file is a projection or an expectation.

- **Source build:** 2026-11-07
- **Final platform verification:** 2026-11-09
- **Machine:** macOS 26.5.2, arm64
- **Node:** 24.18.0 - **npm:** 11.16.0
- **Expo SDK:** 58.0.23 - **React Native:** 0.88.1 - **React:** 19.3.0 - **TypeScript:** 6.0.3

---

## Checks run

Every command below was executed from the project root **after a clean
`npm ci`** against the committed `package-lock.json`.

| # | Command | Result |
| --- | --- | --- |
| 1 | `npm ci` | **Pass.** Clean install from the frozen lockfile, ~25s |
| 2 | `npm run typecheck` (`tsc --noEmit`, strict) | **Pass.** Exit 0, no errors |
| 3 | `npm test` (`tsx --test tests/*.test.ts`) | **Pass.** 110 tests, 110 passed, 0 failed |
| 4 | `npm run lint` (`expo lint`) | **Pass.** Exit 0, no errors, no warnings |
| 5 | `npm run doctor` (`expo-doctor`) | **Pass.** 20/20 checks passed, no issues |
| 6 | `npm run export:web` (`expo export --platform web`) | **Pass.** Exit 0, 16 static routes, 16 bundles into `dist/` |
| 7 | Static-site smoke test over HTTP | **Pass.** 8 routes return 200 with a mounted root element; all 6 bundle files referenced by `/` resolve |
| 8 | `npm run assets:icons` | **Pass.** 6 PNGs rendered from the SVG source geometry |
| 9 | Android Release build | **Pass.** Clean CNG build, arm64-v8a APK, Gradle 9.4.1, installed on Android 15 / API 35 physical test phone |
| 10 | Android runtime walkthrough | **Pass.** Repeated with airplane mode enabled, Wi-Fi disabled, no active default network and a failed external probe; client/catalog/document lifecycle, English/Hindi/Spanish persistence, Hindi PDF/share, backup rejection, screenshots, and app-only video passed |
| 11 | iOS Release Simulator build | **Pass.** Xcode 26.6 Release build for iPhone 17 Pro Simulator / iOS 26.5, installed and launched without Metro |
| 12 | iOS runtime walkthrough | **Pass.** Maestro core, PDF/share, print, backup, English/Hindi/Spanish persistence, media, and app-only video flows |
| 13 | Production web runtime | **Pass.** Chromium narrow/desktop layouts, clean and dynamic routes, reload persistence, backup preview/rejection, English/Hindi/Spanish persistence, and translated Hindi print iframe |

### Test breakdown (110 total)

| File | Tests | Covers |
| --- | --- | --- |
| `tests/money.test.ts` | 13 | Half-up rounding, BigInt precision past 2^53, discount-before-tax, per-line rounding, strict parsing, formatter round-trips |
| `tests/documents.test.ts` | 20 | Draft save idempotence, numbering and separate sequences, issue idempotence, immutable issued snapshots, status transitions and guards, derived overdue, duplicate, idempotent estimate conversion, form round-trip |
| `tests/storage.test.ts` | 22 | Save/load round-trip, versioned envelope, serialized write ordering, write-failure handling and recovery, corrupt JSON, invalid and newer-schema snapshots, schema rejection cases, duplicate ids, total recomputation, numbering protection on restore, backup round-trip, malformed-backup rejection, untouched data after a rejected import, atomic replace, demo determinism |
| `tests/records.test.ts` | 17 | Date validation and arithmetic, email validation, client CRUD and archive rules, catalog CRUD, profile validation and numbering normalisation, snapshot-leak regression, demo-book consistency |
| `tests/pdf.test.ts` | 14 | HTML escaping against injected markup in both layouts, Unicode preservation, offline self-containment, layout divergence, draft watermark, overdue wording, 100-line multi-page structure, safe filenames |
| `tests/dashboard.test.ts` | 12 | Per-currency aggregation with no cross-currency sums, primary-currency selection, status classification, chart month buckets, estimate counting, search and filtering |
| `tests/i18n.test.ts` | 12 | English defaults, legacy snapshot fallback, invalid language rejection, catalogue completeness, dynamic counts/statuses, protected business data/codes, composed accessibility labels, Hindi and Spanish PDF labels |

### Verification highlights

- **Serialized writes** are proven by firing three un-awaited saves and asserting the
  newest one wins (`tests/storage.test.ts`).
- **Write failure** is proven with an injectable failing store: the save rejects with a
  real message, nothing is written, and the queue still works afterwards.
- **A rejected backup leaves data untouched** is asserted byte-for-byte against the
  stored snapshot.
- **PDF escaping** is proven by injecting `</style><script>alert('xss')</script>` plus an
  `onerror` handler into the business name, address, client name, client address, notes
  and line descriptions, then asserting no raw tag or handler survives in either layout
  and that exactly one `</style>` (ours) exists.
- **The platform split is confirmed in the real web bundle**: the web-only string
  `"Opened your browser print dialog"` is present and the native-only strings
  (`"PDF created and shared"`, `"opens the system share sheet"`) are absent.
- **Localization is boundary-safe:** every exact catalogue key has Hindi and Spanish
  text; legacy data defaults to English; user-entered names/codes remain unchanged; and
  real Android, iOS and web relaunches preserve the language choice.
- **Hindi printable output** was generated by the physical Android Release build and
  visually inspected after Devanagari-specific typography correction.

## Defects found and fixed in existing work

The four pre-existing `src/domain` files were kept and corrected rather than replaced.

| # | Defect | Fix |
| --- | --- | --- |
| 1 | **Private data leaked into document snapshots.** The demo builder spread whole `Customer` and `BusinessProfile` records into `doc.customer` / `doc.business`, putting private notes, archive flags, ids, `createdAt` and the numbering counters into every document - and therefore into every exported backup. Found by a round-trip test. | `party()` in `src/data/demo.ts` now projects to `name`/`email`/`address` only. Locked by the regression test "a document snapshot holds only name, email and address" in `tests/records.test.ts` |
| 2 | **Validation short-circuited.** `parseDocForm` skipped all semantic validation whenever any field failed to parse, so a user fixed one error, saved, and discovered the next. | Parse errors and semantic errors are merged in one pass, with the more specific parse message winning for the same field |
| 3 | **Duplicate saves were possible.** `saveDraft` generated the document id itself, so a double tap inserted two documents. | The id is now caller-supplied and created once per editor instance (`useStableValue`), making saves idempotent |
| 4 | **Issue was not reported as idempotent.** Re-issuing correctly avoided burning a number but gave the caller no way to tell, so the UI could not report it honestly. | `issueDocument` now returns `allocated: boolean` |
| 5 | **Deleting a converted draft invoice orphaned its estimate.** The estimate kept `convertedInvoiceId` pointing at a deleted record and could never be converted again. | `deleteDraft` unlinks the source estimate |
| 6 | **`docToForm` hand-rolled number formatting**, which could drift from `money.ts`. | It now uses `formatQuantity` / `formatMoneyInput` / `formatPercent` |
| 7 | **The editor's live line-amount preview used float arithmetic**, so it could disagree with the saved document at large values. | It now calls the same `lineAmountCents` BigInt helper |
| 8 | **Settings guessed the post-reset profile** instead of reading what the store wrote. | It resyncs from `emptyData().profile` / `buildDemoData().profile` |
| 9 | **`divRoundHalfUp` silently misbehaved** on a zero divisor or negative input. | It throws `RangeError`, asserted by a test |
| 10 | **Lint: a ref was read during render** in `useStableValue`. | Replaced with a lazily-initialised `useState` |
| 11 | **`app.json` used three keys removed from the SDK 58 schema** (`android.edgeToEdgeEnabled`, `newArchEnabled`, top-level `splash`), failing `expo-doctor`. | Removed; the splash is configured through the `expo-splash-screen` config plugin |
| 12 | **`@expo/vector-icons` peer dependency `expo-font` was missing**, which `expo-doctor` warns can crash outside Expo Go. | Installed via `npx expo install` |
| 13 | **Android top-level headers rendered under the edge-to-edge status bar.** Source checks could not reveal the visual overlap. | Wrapped the headerless tab navigator in a top-edge `SafeAreaView`; verified on the physical Android build and iOS Simulator |
| 14 | **Gradle `--configure-on-demand` skipped `react-native-screens` codegen** in a clean Release build, producing missing `EventEmitters.h` / `Props.h` native compile errors. | Removed the flag and proved a clean generated-code build before accepting the APK |
| 15 | **The documented simple static server returned 404 on refreshed clean/dynamic web routes.** Expo emits `clients.html` and `[id].html` templates. | Added a route-aware server to `demo-web.zip` and verified direct `/clients`, `/document/doc-005`, and catalog/editor routes |

## What was deliberately NOT done

These remain outside the bounded source-template release:

- **No physical-iPhone pass.** iOS evidence is from a Release Simulator app, not an IPA.
- **No production signing.** Android uses demo signing; iOS Simulator needs no store
  identity. Buyers own production keys, identifiers, profiles, and store accounts.
- **No store submission, marketplace upload, deployment, or account change.**
- **No screen-reader or formal WCAG audit.** Accessibility labels and stable IDs were
  used by automation, but that is not equivalent to assistive-technology certification.
- **No publish, push, commit, tag or deploy.** No git operation was performed.
- **No `npm audit fix --force`.** See below.
- **No global software installed**, and no sibling project touched.

## Open items and honest caveats

1. **`npm audit` reports 12 moderate advisories, 0 high and 0 critical.** The affected
   paths are tooling: `glob` / `minimatch` through `@expo/cli`,
   `@expo/fingerprint`, and TypeScript-ESLint packages through
   `eslint-config-expo`. They are not bundled application-runtime modules.
   `npm audit fix --force` proposes major-regression fixes including downgrading Expo to
   52.0.49 and `eslint-config-expo` to 6.0.0, so it was deliberately not applied.
   The exact frozen-tree JSON audit is retained in owner-only release evidence.
2. **`npm ci` warns that `esbuild` and `fsevents` have unapproved install scripts.** This
   is npm 11's `allow-scripts` prompt, not a failure. `tsx` works regardless, proven by
   98 passing tests. Run `npm approve-scripts` if your policy requires it.
3. **The PNG icons are rendered by a custom script**, not by a vector tool. No SVG
   rasteriser (rsvg-convert, Inkscape, ImageMagick) was available, and adding a native
   image dependency for six static files was not justified.
   `scripts/render-icons.mjs` reproduces the source geometry exactly using only Node's
   standard library, and `assets/source/*.svg` remain the editable originals. Verify the
   PNGs look right at launcher sizes on a real device.
4. **Expo Router typed routes are off.** `experiments.typedRoutes` would make `tsc`
   depend on generated files in `.expo/types`, which do not exist before a dev server or
   export has run. Turning it on makes `npm run typecheck` order-dependent on a clean
   checkout. Enable it if you prefer the stricter `Href` typing.
5. **No component or screenshot test suite ships in the buyer source.** The 98 automated
   tests remain concentrated on the domain and data layers. Release-level Android ADB,
   iOS Maestro, and web Playwright evidence is supplied separately and is tied to this
   release fingerprint.
6. **Accessibility is implemented but not audited.** Roles, labels, `testID`s and
   44-48pt touch targets are in place throughout; no screen-reader pass or WCAG contrast
   measurement was performed.
7. **`LICENSE.txt` is an owner-review draft.** The verified support email and proposed
   single-purchaser grant are present; governing law/forum remains intentionally blank.
   It needs owner and qualified legal review before sale. The scaffold's original Expo
   MIT terms are scoped in `licenses/expo-scaffold-MIT.txt` and explained in
   `THIRD_PARTY_NOTICES.md`.
8. **Dependency licences were verified from the installed tree on 2026-11-07** (781
   packages, all permissive or weak-copyleft, no GPL/AGPL obligation on your app).
   Re-verify after you change dependencies.

## Deliverables

```
Source            71 TypeScript files, 8,413 lines across src/
Tests              7 files, 1,577 lines, 110 tests
Routes            14 Expo Router files -> 16 static web routes
Screens           11 screen implementations (incl. the storage-recovery screen)
Components        17 reusable UI primitives
Domain modules    10 pure modules, zero React / React Native / Expo imports
Data modules       6 (schema, storage, adapter, demo, backup, store)
Services           6 (PDF HTML + 2 platform-split pairs + shared types)
I18n              2 (typed messages/dynamic rules + React provider)
Assets             5 editable SVGs + 6 generated PNGs + a renderer script
Docs              START_HERE, README, ARCHITECTURE, CUSTOMIZATION,
                  KNOWN_LIMITATIONS, CHANGELOG, THIRD_PARTY_NOTICES,
                  LICENSE.txt, BUILD_RESULT
```

## Reproducing these checks

```sh
npm ci
npm run typecheck
npm test
npm run lint
npm run doctor
npm run export:web
```

If `~/.expo` is not writable in your environment, point the Expo CLI at a local
directory for that command only:

```sh
__UNSAFE_EXPO_HOME_DIRECTORY="$PWD/.tooling/expo-home" npm run export:web
```
