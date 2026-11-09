# Ledgerly - Offline Quotes & Invoices Starter

A production-quality Expo (SDK 58) source-code template for a freelance or small
service business: quotes, invoices, clients, a service catalog, PDF export and local
backups. Android, iOS and web from one codebase.

Everything stays on the user's device. There is no account, no server, no sync and no
network call in the app core.

> New here? Read **[START_HERE.md](START_HERE.md)** first.

---

## What it does

**Business profile**
Name, email, address, default currency (USD / INR / EUR), separate invoice and estimate
prefixes, and the next number in each sequence.

**Clients**
Full CRUD with archive. A client in use cannot be deleted, only archived, so history is
never orphaned. Archived clients disappear from pickers but keep their records.

**Service catalog**
Reusable services and products with a name, description and unit price. Inserting one
into a document **copies** it, so editing or deleting a catalog entry can never change a
document you already created.

**Estimates and invoices**
- Multiple editable line items with 3-decimal quantities and cent-accurate prices.
- Percentage discount and tax. Discount applies to the subtotal first, then tax applies
  to the discounted amount.
- Deterministic half-up rounding, computed in `BigInt` so large line amounts stay exact.
- One currency per document. Due dates, notes and a choice of PDF layout.
- Validation on dates, number ranges, blank names, amounts, and email when present.

**Document lifecycle**
`draft -> issued -> paid`, plus `void`, with `overdue` derived (never stored) from an
issued, unpaid invoice past its due date.
- A number is allocated exactly once, at issue time. Re-issuing is a no-op; a double tap
  cannot burn a second number.
- Issuing freezes the client, business and line snapshots. Rebranding your business or
  renaming a client later does not rewrite a document you already sent.
- Issued documents are immutable. To change one, duplicate it into a new draft.
- Estimate -> invoice conversion is idempotent: converting twice reopens the same
  invoice rather than creating a second one.

**Dashboard**
Outstanding amount, overdue amount, all-time paid, draft/overdue/open-quote counts, a
six-month paid-versus-outstanding chart drawn with plain views, and recent documents.
Figures are kept **per currency** and never summed across currencies, because the app has
no exchange rates.

**Search and filter**
Documents filter by free text (number, client, email, notes, line descriptions), by type
and by status including the derived `overdue`.

**PDF export**
Two genuinely different layouts, Classic and Modern. Multi-page safe: the table header
repeats on every page and rows are not split. Header and footer carry the document
number, business, dates and total. All user input is HTML-escaped. No remote stylesheet,
script or font, so export works fully offline.

- **Android / iOS**: `expo-print` renders a real PDF file, which is renamed to something
  readable and handed to the system share sheet via `expo-sharing`. A separate **Print**
  button opens the OS print dialog.
- **Web**: the same HTML opens in your browser's print dialog, where **Save as PDF**
  produces the file. The UI says exactly this on web; it does not claim a silent download.

**Backup and restore**
Versioned JSON with a schema check.
- **Android / iOS**: writes the file and opens the share sheet; imports via the document
  picker.
- **Web**: a real browser download and a real file upload.
- A backup is **parsed and shown to you before anything is replaced**. A malformed,
  tampered or foreign file is rejected and your existing data is untouched.

**Storage**
One versioned snapshot through AsyncStorage (its localStorage implementation on web),
with serialized writes, runtime validation on every read, and bounded record counts.
Save, kill the app, relaunch: your data is there. Storage failures surface a real error;
the app never claims something was saved when it was not.

**Theme**
Real light and dark palettes plus a "System" option, persisted with your data.

**Languages**
English is the default, with complete Hindi and Spanish UI and printable-document
labels. The choice is stored locally, included in backups, and restored across
Android, iOS and web. User-entered business, client and line-item data is never
machine-translated.

## Commands

```sh
npm ci                 # install exactly the tested dependency tree
npm start              # Expo dev server
npm run android        # generate/build and run on Android (Android toolchain required)
npm run ios            # generate/build and run on iOS (macOS/Xcode required)
npm run web            # dev server, open web
npm run typecheck      # tsc --noEmit (strict)
npm test               # 110 unit tests
npm run lint           # expo lint
npm run doctor         # expo-doctor
npm run export:web     # static site into dist/
npm run assets:icons   # regenerate PNG icons from assets/source
```

## Tested with

Node 24.18.0 - npm 11.16.0 - Expo SDK 58.0.23 - React Native 0.88.1 - React 19.3.0 -
TypeScript 6.0.3, on macOS 26.5.2 (arm64).

See [BUILD_RESULT.md](BUILD_RESULT.md) for the exact checks that were run for this
release, and what was deliberately **not** verified.

### Verified release targets

- **Android:** Release APK, arm64-v8a, installed and exercised on an Android 15 / API 35
  physical test phone without Metro, including English/Hindi/Spanish persistence and a
  real Hindi PDF.
- **iOS:** Release iPhone 17 Pro Simulator app on iOS 26.5, installed and exercised
  without Metro, including English/Hindi/Spanish persistence. This is not a
  physical-iPhone or App Store IPA claim.
- **Web:** production static export exercised in Chromium at narrow and desktop
  viewports, including reload persistence, backup upload/download validation, clean and
  dynamic routes, language persistence, a translated Hindi print document, and
  Print / Save as PDF.

The delivery kit includes separate demo binaries and public checksums. Detailed command
logs, device identifiers, and internal release evidence stay private with the seller.
Production signing, physical-iPhone coverage, store submission, and marketplace
acceptance remain buyer/owner responsibilities.

### Serving the static web export

The generated route files use Expo's static `.html` and `[id].html` layout. Configure
your host to map clean and dynamic URLs to those files. The separate `demo-web.zip`
includes a route-aware local Node server; a plain static server without rewrites will
404 on refreshed routes such as `/clients` or `/document/123`.

## Project layout

| Folder | Contains | Depends on |
| --- | --- | --- |
| `src/domain` | Pure business rules: money, dates, documents, clients, catalog, profile, dashboard, search | nothing |
| `src/data` | Schema validation, versioned storage, demo data, backups, the React store | `domain` |
| `src/services` | PDF HTML, print, share, file import/export (platform-split) | `domain` |
| `src/i18n` | Typed English/Hindi/Spanish catalogue, dynamic messages and React provider | `domain` |
| `src/components` | Reusable UI primitives | `theme` |
| `src/screens` | Screen implementations | everything above |
| `src/app` | Expo Router routes - thin wrappers only | `screens` |

`src/domain` has no React import and no I/O, which is why it can be unit-tested under
plain Node. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Scope

Deliberately **not** included: authentication, a backend, network sync, payment
gateways, OCR or LLM features, recurring billing, multi-user access, and any
jurisdiction-specific tax compliance such as GST or VAT filing. The tax field is a plain
configurable percentage. Nothing here is tax, accounting or legal advice.

See [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md) for the full list.

## Licence

Commercial source-code licence - see [LICENSE.txt](LICENSE.txt). You may build and
distribute free or paid apps from this source. You may not resell or redistribute the
template itself. Third-party dependencies keep their own licences, listed with verified
details in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Author: Prayas IT Consulting Services.
