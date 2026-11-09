# Lemon Squeezy asset and delivery checklist

Checked for this release on 9 November 2026 against Lemon Squeezy's public product and
hosted-checkout guidance. This is a local preparation record, not a claim that the
store or product has been approved.

## Product media

- Lemon Squeezy allows up to **10 product images**.
- It recommends high-quality images up to **10 MB each** in a **4:3 aspect ratio**.
- Eight upload-ready **1600 x 1200 px (4:3)** images are prepared under
  `lemon-squeezy/`, beginning with `01-ledgerly-cover.png`.
- Keep the title, product type, and platform labels inside the safe central area so
  hosted-checkout crops do not remove them.
- Preview the actual hosted checkout with **Show product media** enabled before going
  live.
- Use only the genuine runtime screenshots and walkthrough files under `previews/`.
- Place the English overview first, followed by genuine Hindi/Spanish screens and the
  localized PDF preview. Do not imply that user-entered business data is automatically
  translated.
- Use `LEMON_SQUEEZY_LISTING.md` for the checkout description, variant, confirmation
  modal, receipt, support/refund wording and file order.

## Delivery

- Deliver the final buyer source ZIP directly through the product.
- Lemon Squeezy requires a product name, price and at least one file. It supports
  unlimited product files up to 5 GB total; this release remains far below that limit.
- The static web demo, demo binaries, and marketplace assets are separate owner-facing
  files; `UPLOAD_MANIFEST.md` identifies which files buyers receive.
- Do not upload signing keys, private release evidence, raw agent logs, or workstation
  paths.

## Receipt and support

- Seller display name: **Prayas IT Consulting Services**.
- Support/reply address: **support.prayasit@gmail.com**.
- Run a test-mode purchase after attaching the final bytes and verify the receipt,
  reply-to address, filenames, and downloads.
- Store activation and live-mode availability are account-level outcomes and are not
  implied by this package.

Sources:

- https://docs.lemonsqueezy.com/help/products/adding-products
- https://docs.lemonsqueezy.com/help/checkout/hosted-checkout
- https://docs.lemonsqueezy.com/help/getting-started/test-mode
