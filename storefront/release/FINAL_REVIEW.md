# Ledgerly v1.0.0 final release review

## Verdict

**READY_FOR_OWNER_REVIEW — PROMOTED BYTES VERIFIED**

The exact multilingual candidate archives pass source, Android, iOS Simulator, web,
media, documentation, packaging, and clean-extraction gates. Gated promotion copies
those exact bytes to the top-level release filenames and verifies them with
`SHA256SUMS.txt`.

This verdict is not marketplace approval, production signing, a physical-iPhone pass,
or permission to skip the owner/legal review items below.

## Exact candidate

| Candidate | Files | SHA-256 | Result |
| --- | ---: | --- | --- |
| `candidates/offline-quotes-invoices-starter-v1.0.0.zip` | 132 | `4ad0c1dd1fbc94974b477ad2aadc1104ab0f9bfeeb8d1036133ad670e5b64dfc` | Clean extraction passed |
| `candidates/demo-web.zip` | 73 | `3a0f2cbae1f316cb1e4f77a4ed10dc4155527724af9d4e0a75a6764d15b2ede0` | Route-aware extracted demo passed |
| `candidates/marketplace-assets.zip` | 70 | `7395289301fd47796bf239b6e98b9c514fb5fb94b5faf2d484b4f4feb93b5e5a` | Store-specific asset, copy and dimension gates passed |

Final promotion copies these bytes unchanged. The promoted top-level archives must
match the values above and pass ZIP integrity checks.

## Multilingual release scope

- English is the default language.
- Hindi and Spanish can be selected in Settings and persist across relaunch.
- The selected language is stored locally, included in backups, restored from backups,
  and preserved by demo/empty-data resets.
- Existing version-1 snapshots and backups without a language field remain compatible
  and default to English.
- Navigation, shared controls, validation/errors, dynamic status/count/date messages,
  accessibility descriptions, and printable document labels are localized.
- User-entered business, client, catalog, and document values are never translated.
- Hindi printable output uses Devanagari-capable system-font fallbacks and avoids
  Latin-only letter spacing and uppercase transformations.
- Spanish is the optional third language because it expands buyer reach without adding
  right-to-left layout risk.

## Verification actually completed

### Source and fresh extraction

- Final source validation: `source-validation-attempt-11.log`.
- Exact candidate clean extraction: `fresh-extraction-attempt-9.log`.
- Frozen `npm ci` from the exact buyer archive.
- TypeScript strict check passed.
- **110/110 unit tests passed**, including 12 localization tests.
- Expo lint passed with no warnings.
- Expo Doctor passed 20/20 checks.
- Production web export produced 16 static routes.
- 132 buyer-source archive members, with no `node_modules`, generated native projects,
  `.git`, `.env`, private workstation paths, symlinks, unsafe paths, or duplicate ZIP
  members.
- 110 packaged source files were SHA-compared with the tested workspace before checks
  ran.

Evidence: `release-evidence/fresh-extraction.json` and
`release-evidence/commands/fresh-extraction-attempt-9.log`.

### Android

- Final release build: `android-release-attempt-18.log`.
- Enforced-offline physical-device walkthrough:
  `android-walkthrough-attempt-14.log`.
- Release arm64-v8a APK built, installed, and cold-launched without Metro on an
  Android 15 / API 35 physical test phone.
- Client/catalog creation, multi-line invoice, issue, paid/reopen, force-stop/relaunch
  persistence, PDF/share, backup export/cancel, malformed-backup rejection, and demo
  reset passed.
- The complete walkthrough passed with airplane mode enabled, Wi-Fi disabled, no active
  default network, and a failed external connectivity probe.
- English, Hindi, and Spanish switching/persistence passed.
- Hindi and Spanish PDFs were generated from the release APK.
- The final 360 dp Spanish capture shows complete two-line creation-action labels
  without overflow.
- Public screenshots and video are derived from recorded evidence through explicit
  status/navigation-bar cropping; public hashes match the sanitized evidence manifest.

APK SHA-256:
`1c1844060170bb6bb47d80e4fba5928712bcad0aae41566443c79965f20c0a69`.

Evidence: `release-evidence/android/build.json`,
`release-evidence/android/walkthrough.json`,
`release-evidence/android/screenshots/manifest.json`, and
`release-evidence/android/video-manifest.json`.

### iOS

- Final release build: `ios-release-attempt-5.log`.
- Final evidence summary: `ios-walkthrough-attempt-5.log`.
- Xcode 26.6 Release build installed and cold-launched without Metro on an iPhone 17 Pro
  Simulator running iOS 26.5.
- Six passing Maestro suites cover multilingual persistence/Hindi PDF share, core
  lifecycle/persistence, PDF/share, native print, backup picker cancellation, clean
  media, and an app-only walkthrough.
- Final English, Hindi, and Spanish screenshots and app-only video were recaptured from
  this build.
- The public clip contains no Simulator home screen or personal content.

iOS Simulator archive SHA-256:
`d0f5dcbed836f92f9c89b5b7380e075485f230179244aff915f0cf5fa4a35614`.

This is a Simulator `.app` archive, not an IPA and not physical-iPhone evidence.

Evidence: `release-evidence/ios/build.json`,
`release-evidence/ios/walkthrough.json`, and the six passing JUnit XML reports.

### Web

- Final runtime verification: `web-runtime-attempt-8.log`.
- Production export exercised in Chromium.
- Real client creation persisted after reload.
- Backup creation, valid preview/cancel, malformed rejection with data unchanged, and
  Print / Save as PDF iframe invocation passed.
- English default plus Hindi/Spanish persistence passed; Hindi print HTML used `lang=hi`
  and translated labels while customer data remained unchanged.
- Clean and dynamic routes returned 200, including `/clients`, `/document/doc-005`,
  `/document/edit`, and `/catalog/cat-001`.
- Narrow and desktop layouts reported no horizontal overflow.
- Final 500x900 English/Hindi/Spanish captures and the 1280x900 desktop capture are
  distinct and bound to the final web evidence hashes.
- Extracted `demo-web.zip` passed its route-aware local server checks.

Evidence: `release-evidence/web/walkthrough.json` and
`release-evidence/fresh-extraction.json`.

### Storefront kit

- Gumroad's current guidance was rechecked: up to eight covers, recommended
  1280 x 720 images under 50 MB, and an optional thumbnail of at least 600 x 600.
- Eight ordered Gumroad covers at exactly 1280 x 720 and a 600 x 600 thumbnail passed
  the media gate.
- Lemon Squeezy's current guidance was rechecked: up to 10 high-quality product images,
  recommended 4:3 and under 10 MB each.
- Eight ordered Lemon Squeezy images at exactly 1600 x 1200 passed the media gate.
- Genuine Android, iOS and web screenshots plus the Android/iOS walkthrough MP4 files
  remain in the kit with their provenance.
- Ready-to-paste Gumroad and Lemon Squeezy product fields, descriptions, media/file
  order, confirmation-modal text, receipt text, support/refund wording and publishing
  checklists are included.
- Editable SVG sources are included for both store-specific slide sets.

Evidence: `release-evidence/media/manifest.json`,
`release-evidence/docs/manifest.json`, `marketplace-assets/MEDIA_INDEX.md`,
`marketplace-assets/GUMROAD_LISTING.md`, and
`marketplace-assets/LEMON_SQUEEZY_LISTING.md`.

## Security and privacy

- `npm audit` on the frozen tree reports **12 moderate, 0 high, 0 critical** advisories.
  Paths are Expo CLI/fingerprint and TypeScript-ESLint tooling. Forced fixes propose
  incompatible major regressions and were not applied.
- Exact audit JSON is retained in owner-only `release-evidence/npm-audit.json`.
- Internal command logs and release evidence contain local paths and device/simulator
  identifiers. They are explicitly owner-only and are not buyer downloads.
- `UPLOAD_MANIFEST.md` is the authoritative public/private boundary. Never upload the
  whole `outputs/` folder.
- The scoped Expo scaffold attribution is `licenses/expo-scaffold-MIT.txt`; Ledgerly
  source uses `LICENSE.txt`.

## Independent review

Independent read-only review reports are preserved under `release-evidence/reviews/`.
The original privacy, licence, media, offline, web, and promotion-gate findings were
resolved. The multilingual follow-up findings were also resolved: Spanish action-label
overflow, composed accessibility descriptions, user-value translation collisions, and
missing Spanish PDF evidence.

The final blocker-focused review confirmed that the product-level multilingual
findings were resolved and correctly blocked the stale pre-i18n top-level archives.
The automated candidate gate and gated promotion then refreshed those archives,
checksums, and the release manifest from the exact candidate reviewed here.

## Non-blocking limitations

- No physical-iPhone pass.
- No production signing, EAS configuration, app-store submission, marketplace upload,
  or deployment.
- No formal screen-reader/WCAG audit.
- Local application data and exported backups are not app-level encrypted.
- The commercial licence remains an owner-review draft.

## Owner actions before upload

1. Complete governing law and dispute forum in `LICENSE.txt` with qualified legal
   advice.
2. Confirm the proposed single-purchaser / single-organisation licence model.
3. Confirm final price, refund/support wording, storefront crop/order, and product copy.
4. Compare every public upload file with `SHA256SUMS.txt`.
5. Attach only the buyer downloads listed in `UPLOAD_MANIFEST.md`.
6. Run Gumroad/Lemon Squeezy test purchases and verify receipts, reply-to, filenames,
   hashes, and downloads before going live.
