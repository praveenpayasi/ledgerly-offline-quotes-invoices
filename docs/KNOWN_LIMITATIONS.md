# Known limitations

Read this before you buy, and before you promise anything to a client. Everything below
is a deliberate scope decision, not a defect.

---

## Storage

**It is a local snapshot, not a database.** One JSON document under one AsyncStorage key
(localStorage on web), rewritten whole on every change.

- **Bounded by design**: 500 clients, 500 catalog items, 2,000 documents, 100 line items
  per document. These are enforced in the domain layer and again on import. At those
  limits a snapshot is a few hundred KB.
- **Not encrypted.** AsyncStorage stores plain text. On Android and iOS the app sandbox
  and the device lock are the protection. On web it is `localStorage`, readable by any
  script running on the same origin and by anyone with access to the browser profile.
  Do not tell your users their data is encrypted. If you need that, swap the adapter in
  `src/data/asyncStorage.ts` for `expo-secure-store` or an encrypted SQLite build, and
  note that `expo-secure-store` has its own size limits.
- **Uninstalling the app deletes everything.** On web, clearing site data does the same.
  Backups are the only recovery path, and they are manual.
- **No sync, no multi-device, no multi-user, no concurrent access.** Two devices are two
  unrelated books.
- **No automatic backup.** The user must export a file. There is no reminder.
- **Long lists are paged, not virtualised.** The Documents and Clients screens render 50
  rows at a time behind a "Show more" button (`src/hooks/usePagedList.ts`). This keeps
  one scroll container per screen - nesting a `FlatList` inside the `ScrollView` that
  provides safe-area, keyboard and max-width behaviour is the pattern React Native warns
  against. At 2,000 documents, scrolling to the end means tapping "Show more" 40 times.
  If that matters for your users, restructure those two screens around a `FlatList` with
  a `ListHeaderComponent`.
- If you need tens of thousands of documents, full-text search or partial reads, move to
  `expo-sqlite`. The `KeyValueStore` seam makes the storage swap easy, but the
  whole-snapshot model itself would need rethinking.

**What is genuinely covered:** writes are serialized so an older snapshot can never
overwrite a newer one; every read is validated; a corrupt snapshot is reported rather
than silently replaced; failed writes surface a real error instead of a false "saved".

## Web differs from native, on purpose

| | Android / iOS | Web |
| --- | --- | --- |
| PDF export | `expo-print` writes a real PDF file, then the system share sheet opens | The browser print dialog opens. **"Save as PDF" produces the file** |
| Print | OS print dialog (AirPrint / Android print service) | Same browser print dialog |
| Backup export | File written, then the share sheet opens. There is no silent write to Downloads | A real browser download |
| Backup import | `expo-document-picker` | A real `<input type="file">` upload |
| Storage | AsyncStorage (SQLite / native) | `localStorage` |

The UI changes its own wording per platform (`exportCapability`, `transferCapability`).
On web the button says "Print / Save as PDF", not "Export PDF", because the app cannot
hand you a `.pdf` without the browser dialog.

**Consequences on web:**
- Exact PDF pagination, margins and fonts depend on the browser and the user's print
  settings. Chrome, Safari and Firefox will not produce byte-identical files.
- Some browsers add their own header and footer (URL, page number) unless the user turns
  them off in the print dialog.
- Printing opens a hidden same-origin iframe. If an extension or a strict Content
  Security Policy blocks it, the app reports the failure rather than failing silently.
- `expo-sharing` is unused on web. The Web Share API cannot share a local file URI.
- A file-picker cancel is detected through the `cancel` event. Older engines never fire
  it, so the promise simply stays pending. Nothing has changed at that point, and the
  user can pick again.
- Expo's static export writes clean routes as `.html` files and dynamic routes as
  `[id].html` templates. Your host must provide matching rewrites. The supplied
  `demo-web.zip` includes a route-aware local server; a generic static server without
  rewrites will return 404 after refreshing a clean or dynamic URL.

## PDF generation

- The PDF is produced by the **platform web view** (`expo-print`) or by the **browser**.
  There is no PDF engine in this codebase. Rendering therefore varies slightly between
  Android, iOS and each browser.
- iOS `WKWebView` cannot load local asset URLs in printed HTML. The layouts use no
  images at all, so this does not bite - but if you add a logo image you must inline it
  as a base64 data URI.
- Fonts are a **system font stack**, so the PDF matches the device rather than being
  pixel-identical everywhere. No web font is downloaded; that is what keeps export fully
  offline.
- Page numbers ("Page 1 of 3") are **not** printed. CSS counters in print headers are
  unreliable across the WebKit, Chromium and Android print pipelines. The footer carries
  the document number, business, dates and total instead, which is what actually matters
  if a page is separated.
- Very long single line-item descriptions can produce an awkward break. Rows are kept
  whole (`page-break-inside: avoid`), but a single row taller than a page cannot be.
- There is no logo image upload. The business mark is typographic.

## Money and tax

- **The tax field is a plain configurable percentage.** It is not GST, VAT, sales tax or
  any specific regime. There is no tax registration number field, no HSN/SAC code, no
  reverse charge, no place-of-supply logic, no CGST/SGST/IGST split, no tax filing and
  no e-invoicing or IRN generation.
- **Nothing in this app is tax, accounting, legal or financial advice.** If your users
  need compliant invoices in their jurisdiction, that is work you must add and verify
  with a qualified professional there.
- One tax rate and one discount rate per document. No per-line tax, no compound tax, no
  withholding, no rounding adjustment line.
- One currency per document, and **no currency conversion anywhere**. The dashboard
  reports each currency separately and never sums across them, because the app has no
  exchange rates and will not fetch any.
- No partial payments, no payment schedules, no credit notes, no refunds, no ageing
  buckets beyond "overdue", no late fees, no interest.
- Rounding is half-up at the cent, per line, then discount-before-tax. That is a
  convention. Verify it matches what your users' accountants expect.

## Not included at all

No authentication or user accounts. No backend, API or cloud sync. No payment gateway or
"pay now" link. No email or SMS sending - nothing is ever delivered to a customer by the
app; the user shares the PDF themselves. No OCR, receipt scanning, LLM or AI feature. No
recurring or subscription billing. No time tracking or expenses. No inventory. No
reporting beyond the dashboard. No CSV or accounting-software export (JSON backup only).
No push notifications or due-date reminders. No analytics or crash reporting. No
app-level passcode or biometric lock.

## Accessibility and UI

- Every interactive control has an accessibility role, a label and a stable `testID`,
  and touch targets are at least 44-48pt. Layouts reflow at a 760pt breakpoint and the
  web layout is capped at 920pt.
- **Not** verified with a screen reader on real hardware, and not audited against WCAG.
  Contrast was chosen by eye against the palette, not measured.
- Large system font sizes are respected by React Native's default text scaling, but the
  layouts have not been tested at extreme accessibility text sizes.
- Dates are entered as `YYYY-MM-DD` text, not through a native date picker. This keeps
  the dependency list small and behaves identically on all three platforms; it is less
  comfortable on a phone. Add `@react-native-community/datetimepicker` if you want one.
- English, Hindi and Spanish are included. There is no automatic translation of
  customer-entered content, no locale-specific tax logic, and no RTL language/layout
  support. Adding Arabic, Hebrew or another RTL locale requires a dedicated layout,
  icon-direction and visual QA pass.
- Stored dates remain ISO `YYYY-MM-DD`; display and PDF month labels are localized.
  `Intl.NumberFormat` handles currency formatting and falls back to a plain symbol if
  ICU data is unavailable.

## Testing

- **110 unit tests** cover the domain, data and localization layers: money and rounding, document
  lifecycle and idempotence, numbering, immutable snapshots, per-currency aggregation,
  search, storage round-trip and failure handling, backup validation, and PDF escaping.
- There are **no component, screen, snapshot or end-to-end tests.** The UI is verified by
  running it, not by an automated suite.
- `tests/` uses Node's built-in runner through `tsx`. There is no Jest config, no
  `jest-expo` preset and no native module mocking. Adding
  `@testing-library/react-native` is straightforward but is your work.

## Platform validation status

See [BUILD_RESULT.md](../BUILD_RESULT.md) for the precise list of what was and was not
run for this release.

In short: TypeScript, lint, `expo-doctor`, the 110 unit tests and the static web export
were executed and pass. A Release Android APK was installed and exercised on an
Android 15 / API 35 arm64-v8a physical test phone. A Release iOS app was installed and
exercised on an iPhone 17 Pro Simulator running iOS 26.5. The production web export was
exercised in Chromium at narrow and desktop viewports.

These are bounded release checks, not universal certification. There was no physical
iPhone pass, no screen-reader audit, no production signing, and no store submission.
The demo binaries are evaluation builds.

## Release and signing

- **Signing keys, store accounts, app review and compliance are yours.** This template
  ships no credentials and no EAS project id, and `app.json` carries placeholder
  identifiers (`com.prayasit.ledgerly`) that you **must** replace with your own.
- There is no `eas.json`. Add one when you are ready - `npx eas-cli@latest build:configure`.
- Continuous Native Generation is in use: there are no `ios/` or `android/` folders and
  you should not create them by hand. Configure native behaviour through `app.json` and
  config plugins.
- Expo Go is fine for a first look. Any library with native code needs a development
  build.
- The delivery kit includes listing copy and genuine previews, but no final privacy
  policy or age-rating decision. Apple and Google require privacy disclosures even for
  an app that collects nothing - say plainly that all data stays on the device.

## Support

This is a source-code template sold as-is. The licence grants you the source and the
right to ship apps from it. It does not include a support contract, a service-level
agreement, consulting time, or a promise of future updates or SDK upgrades. Any support
arrangement is separate and must be agreed in writing.
