# Changelog

All notable changes to this template are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this
project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-09

First public release.

### Added

**Platform**
- Expo SDK 58 (`expo@58.0.23`), React Native 0.88.1, React 19.3.0, TypeScript 6.0.3.
- Expo Router file-based navigation with routes in `src/app`, bottom tabs
  (Overview, Documents, Clients, Settings) and stack screens for editors and detail views.
- Android, iOS and web from one codebase, with a static web export.
- Light and dark themes plus a "System" option, persisted with the user's data.
- Responsive layouts: single column on phones, two columns above 760pt, capped at 920pt
  on the web.
- Persisted language selection with English as default plus complete Hindi and Spanish
  UI, accessibility labels and printable PDF labels.
- Backward-compatible language parsing: snapshots/backups without a language field
  default to English; new backups preserve the selection.

**Business features**
- Business profile: name, email, address, default currency (USD / INR / EUR), separate
  invoice and estimate prefixes, and the next number in each sequence.
- Clients: create, edit, archive, restore, and delete when unreferenced.
- Service catalog: create, edit and delete reusable items; inserting one into a document
  copies it rather than referencing it.
- Estimates and invoices with multiple line items, 3-decimal quantities, cent-accurate
  prices, percentage discount and tax, due dates, notes and a choice of PDF layout.
- Document lifecycle `draft -> issued -> paid` plus `void`, with `overdue` derived from
  the due date rather than stored.
- Numbers allocated exactly once at issue time; re-issuing never burns a second number.
- Client, business and line snapshots frozen at issue, so later edits never rewrite a
  sent document. Issued documents are immutable; "Duplicate as draft" is the edit path.
- Idempotent estimate-to-invoice conversion that reopens the existing invoice on a
  second attempt.
- Dashboard with outstanding and overdue amounts, all-time paid, counts, a six-month
  paid-versus-outstanding chart drawn with plain views, and recent documents - reported
  per currency and never summed across currencies.
- Document search across number, client, email, notes and line descriptions, with type
  and status filters including the derived `overdue`.

**Data**
- Versioned local snapshot (schema version 1) through AsyncStorage, with serialized
  writes, runtime validation on every read and bounded record counts.
- Corrupt or foreign snapshots are reported on a dedicated recovery screen and are not
  overwritten.
- JSON backup export and import, with a parsed preview and an explicit confirm. Invalid
  files are rejected without touching existing data; restore is an all-or-nothing replace.
- Restored backups can never reissue a document number that is already in use.
- Deterministic demo dataset ("Alder Studio"), clearly labelled as sample data, with a
  reset-to-empty function and a restore-sample function.

**Documents and sharing**
- Two PDF layouts, Classic and Modern, with repeating table headers for multi-page
  printing, a document footer, full HTML escaping of user input, Unicode and currency
  support, and no remote asset of any kind.
- Native: `expo-print` to a real PDF file plus the system share sheet, and a separate
  OS print dialog. Web: the same HTML through the browser print dialog.
- Native backup export through the share sheet and import through the document picker;
  web backup download and upload.

**Developer experience**
- 110 unit tests over the domain, data, PDF and localization layers using `node:test`
  via `tsx`.
- Scripts: `typecheck`, `test`, `lint`, `doctor`, `export:web`, `assets:icons`.
- Original editable SVG artwork in `assets/source/`, plus a dependency-free Node
  renderer (`scripts/render-icons.mjs`) that regenerates every PNG from it.
- Documentation: `START_HERE.md`, `README.md`, `docs/ARCHITECTURE.md`,
  `docs/CUSTOMIZATION.md`, `docs/KNOWN_LIMITATIONS.md`, `THIRD_PARTY_NOTICES.md`,
  `BUILD_RESULT.md`.

### Fixed during release verification

- Added a top safe-area boundary around the headerless tab navigator so Android
  edge-to-edge status bars do not overlap top-level screen headers.
- Removed Gradle `--configure-on-demand` from the release command because it skipped
  dependency code generation for `react-native-screens` in a clean build.
- Added route-aware serving for the packaged static web demo so refreshed clean and
  dynamic routes resolve to Expo's generated HTML files.

[1.0.0]: #100---2026-11-09
