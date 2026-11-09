# Ledgerly v1.0.0 upload manifest

This file separates buyer downloads, storefront media, and private owner evidence.
Hashes below identify the exact multilingual candidate bytes that passed clean
extraction. Final promotion copies those archive bytes unchanged; verify them against
`SHA256SUMS.txt` before upload.

## Buyer downloads

| File | Purpose | Platform/language label | SHA-256 |
| --- | --- | --- | --- |
| `offline-quotes-invoices-starter-v1.0.0.zip` | Primary buyer source, docs, licence/notices, sample PDFs, and preview screenshots | Android / iOS / web source; English, Hindi, Spanish | `4ad0c1dd1fbc94974b477ad2aadc1104ab0f9bfeeb8d1036133ad670e5b64dfc` |
| `demo-web.zip` | Tested production browser demo with route-aware local server | Web static demo; English, Hindi, Spanish | `3a0f2cbae1f316cb1e4f77a4ed10dc4155527724af9d4e0a75a6764d15b2ede0` |
| `demo-builds/ledgerly-android-demo-arm64-v8a.apk` | Evaluation APK; demo signing, arm64-v8a | Android 15 / API 35 physical-device tested; English, Hindi, Spanish | `1c1844060170bb6bb47d80e4fba5928712bcad0aae41566443c79965f20c0a69` |
| `demo-builds/ledgerly-ios-simulator-arm64.zip` | Evaluation `.app` archive; not an IPA | iPhone 17 Pro Simulator / iOS 26.5 tested; English, Hindi, Spanish | `d0f5dcbed836f92f9c89b5b7380e075485f230179244aff915f0cf5fa4a35614` |
| `demo-builds/README.md` | Accurate demo-build usage, language, and signing limitations | Buyer guidance | `3b7e84a8e57d3a162520b1dd4b6c6a51a24a8148a2d8f734dadced9663e0753a` |
| `SHA256SUMS.txt` | Public integrity manifest for all distributed files above | All downloads | Generated at promotion; intentionally not self-hashed |

Production signing, physical-iPhone installation, store submission, and buyer-specific
bundle identifiers are not included.

## Storefront/owner media

`marketplace-assets.zip`

- SHA-256:
  `7395289301fd47796bf239b6e98b9c514fb5fb94b5faf2d484b4f4feb93b5e5a`
- Contains canonical listing copy, Gumroad/Lemon Squeezy requirement notes, asset
  provenance, ready-to-paste store fields/receipt/confirmation/support/refund copy,
  editable covers and store slides, exact-size PNG covers/thumbnail, genuine
  English/Hindi/Spanish platform previews, localized PDF samples, and app-only
  walkthrough clips.
- This is an owner upload/marketing kit. It does not need to be offered as a buyer
  download.

### Store field mapping

| Store | Primary media | Delivery |
| --- | --- | --- |
| Gumroad | Eight ordered 1280 x 720 images under `gumroad/`, plus its 600 x 600 thumbnail | Attach the buyer downloads listed above |
| Lemon Squeezy | Eight ordered 1600 x 1200 images under `lemon-squeezy/`, with product media enabled | Attach the same buyer downloads after store activation |

Seller display name: **Prayas IT Consulting Services**
Support/reply address: **support.prayasit@gmail.com**

## Owner-only — never upload or send to buyers

- `outputs/release-evidence/` — raw command logs, local paths, simulator/device
  identifiers, system logs, frame-inspection evidence, and internal manifests.
- `outputs/FINAL_REVIEW.md` — owner-facing release verdict and unresolved owner items.
- `outputs/candidates/` — internal promotion inputs; upload only the promoted top-level
  files whose hashes match this manifest and `SHA256SUMS.txt`.
- `work/invoice-release/` — orchestration, state, local tools, scratch extraction, and
  device-control files.
- `outputs/FINALIZE_BUYER_ZIP_MASTER_PROMPT.md`
- `outputs/LEDGERLY_READINESS_2026-11-09.md`
- `outputs/MASTER_PROMPT_OFFLINE_INVOICE_STARTER.md`
- `outputs/NEXT_TEMPLATE_DECISION.md`
- Raw agent transcripts, signing material, credentials, personal files, and account
  verification records.

Do **not** archive or upload the whole `outputs/` folder.

## Owner review before upload

1. Complete governing law/forum in `LICENSE.txt` with qualified legal advice.
2. Confirm the proposed single-purchaser / single-organisation licence model.
3. Confirm price, refund/support wording, final storefront crop, and download order.
4. Compare all upload bytes against `SHA256SUMS.txt`.
5. Run a storefront test purchase and verify receipt/reply-to, filenames, and downloads.
