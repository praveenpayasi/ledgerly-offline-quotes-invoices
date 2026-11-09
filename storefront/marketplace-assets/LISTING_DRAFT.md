# Ledgerly canonical product copy

## Title

Ledgerly - Offline Quotes & Invoices Starter for Expo

## Suggested launch test price

**USD 29 one-time**

This is a suggested test price, not a valuation promise or a permanent discount.

## Short benefit statement

Ship a polished offline quotes-and-invoices app faster, with exact money math,
versioned local backups, two PDF layouts, and one Expo/TypeScript codebase you can
rebrand for Android, iOS, and web.

## Product description

Ledgerly is a commercial React Native source-code starter for developers and small
agencies building apps for freelancers and service businesses.

The included demo app works without an account or backend. It manages clients, reusable
services, estimates, invoices, local persistence, JSON backup/restore, and PDF
print/share flows. Business rules are isolated from the UI and covered by focused tests,
so you can customize the product without rewriting the financial core.

### Included features

- Expo SDK 58, React Native 0.88, React 19, and strict TypeScript
- Expo Router navigation with responsive Android, iOS, and web UI
- Light, dark, and system themes
- English default plus Hindi and Spanish UI/PDF labels, persisted in local backups
- Business profile and USD / INR / EUR document currencies
- Client and reusable service catalog management
- Estimates and invoices with multiple line items
- Three-decimal quantities and two-decimal prices
- Deterministic half-up rounding, discount-before-tax math
- Draft, issued, paid, void, and derived overdue states
- Idempotent estimate-to-invoice conversion
- Immutable issued document snapshots
- Currency-separated dashboard totals and search/filter
- Versioned local persistence with validated JSON backup/restore
- Two offline PDF HTML layouts with input escaping and multipage rules
- Native print/share workflows and browser Print / Save as PDF
- Deterministic synthetic demo data and safe reset-to-empty
- Editable SVG brand assets and generated app icons
- Buyer setup, architecture, customization, troubleshooting, and limitations docs
- Locked npm dependencies plus domain, storage, and PDF tests

### What the download contains

- Complete Ledgerly source archive
- Separate tested static web demo archive
- Frozen `package-lock.json`
- Setup and customization documentation
- Commercial source-code license draft and third-party notices
- Editable original SVG assets
- Synthetic sample data and sample PDFs
- Localized Hindi PDF sample and genuine Hindi/Spanish runtime previews
- Tested Android demo APK
- iOS Simulator demo archive
- Final checksums and accurate platform labels

The binaries are evaluation builds. Production signing, store identities, and store
submission remain the buyer's responsibility.

Detailed command logs, device identifiers, raw simulator logs, and internal release
evidence are retained privately by the seller and are **not** buyer downloads.

### Deliberately not included

No backend, login, cloud sync, payment gateway, email delivery, push notifications,
subscriptions, OCR/AI feature, jurisdiction-specific tax compliance, GST/e-invoicing,
accounting advice, production signing, or app-store submission.

The tax field is configurable percentage arithmetic only. Local app data is not
encrypted. Read the included limitations before adapting the starter for sensitive or
regulated data.

## Requirements

- macOS, Windows, or Linux for JavaScript development
- Node 24.18.0 and npm 11.16.0 are the tested versions
- Expo-compatible Android/iOS tooling for native builds
- macOS with Xcode is required for local iOS builds
- Your own bundle identifiers, signing credentials, store accounts, privacy disclosures,
  and production compliance work

## FAQ

### Is this a hosted SaaS product?

No. It is downloadable source code. There is no hosted service, account, or recurring
subscription.

### Can I publish an app built from it?

The proposed commercial license permits customization and distribution of resulting
free or paid applications. It does not permit reselling or redistributing Ledgerly as a
template, starter kit, component library, or source-code product. Review the included
license draft before relying on it.

### Does it process payments or send invoices automatically?

No. Users create a PDF and choose how to share it. The app does not process payments,
send email, or claim delivery tracking.

### Is it GST, VAT, or tax compliant?

No compliance claim is made. It performs documented percentage arithmetic only. Buyers
must adapt and verify legal, tax, invoice, privacy, and retention requirements for their
jurisdictions.

### Does it work offline?

Core data entry, persistence, search, backup generation, and PDF generation require no
account or app-core network call. The Android release walkthrough was repeated in
observed airplane mode with no active default network. Platform print/share UI and
installation still behave according to the device.

### Which languages are included?

English is the default. Hindi and Spanish are included across the app UI,
accessibility labels and printable PDF labels. The language choice persists locally and
inside backups. Customer names, addresses, notes and line descriptions remain exactly
as entered; Ledgerly does not machine-translate business data. RTL languages are not
included in this release.

### Is data encrypted?

No. Native storage uses the app sandbox through AsyncStorage; web uses localStorage.
Device lock and OS sandboxing are not app-level encryption.

### Is support or lifetime updates included?

No lifetime support, compatibility guarantee, update schedule, or service level is
promised. Product-delivery questions can be sent to **support.prayasit@gmail.com**;
any broader support terms must be added separately by the owner.

### Is this approved by Gumroad, an app store, or another marketplace?

No. This is a locally prepared listing draft and source-template release package.
Marketplace acceptance and signed app-store distribution are separate outcomes.

## Preview captions

1. **Overview:** currency-separated outstanding, overdue, paid, and recent-document
   summaries.
2. **Document editor:** exact quantity/price entry, discount-before-tax totals, due date,
   notes, and layout selection.
3. **Document details:** guarded issue/payment/void transitions and PDF actions.
4. **Clients:** searchable local client book with history-safe archive behavior.
5. **Settings:** business identity, numbering, theme, backup/restore, and demo reset.
6. **PDF samples:** Classic and Modern layouts generated from the tested app.
7. **Languages:** genuine Hindi and Spanish screens plus a Hindi PDF generated by the
   release build.

## Store-specific ready-to-paste files

- `GUMROAD_LISTING.md` contains Gumroad fields, full copy, tags, media order,
  post-purchase message, support/refund wording and buyer file order.
- `LEMON_SQUEEZY_LISTING.md` contains Lemon Squeezy fields, checkout copy, variant,
  media order, confirmation modal, receipt, support/refund wording and test-mode
  acceptance steps.
- `MEDIA_INDEX.md` records exact dimensions, sizes, media order and genuine runtime
  sources.
- `PUBLISHING_CHECKLIST.md` separates completed marketing content from seller-account,
  legal, tax and live-checkout decisions.

The marketing and customer-support text is complete. Qualified counsel must still fill
the governing-law/dispute-forum fields in `LICENSE.txt`; no jurisdiction has been
invented for the owner.
