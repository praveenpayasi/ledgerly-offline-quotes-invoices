# Ledgerly storefront publishing checklist

## Files and integrity

- [ ] Attach only the buyer files listed in `UPLOAD_MANIFEST.md`.
- [ ] Verify every attached file with `SHA256SUMS.txt`.
- [ ] Do not attach `marketplace-assets.zip`, release evidence, candidates, raw logs,
      signing material, or the complete `outputs/` directory.
- [ ] Confirm the Android APK is labeled demo-signed and arm64-v8a.
- [ ] Confirm the iOS archive is labeled Simulator-only and not an IPA.

## Gumroad

- [ ] Use the values and copy in `GUMROAD_LISTING.md`.
- [ ] Upload the eight `gumroad/` covers in numeric order.
- [ ] Set `gumroad/ledgerly-thumbnail-600x600.png` as the thumbnail.
- [ ] If using video, upload the approved MP4 to an owner-controlled YouTube/Vimeo
      account and embed it after the opening description.
- [ ] Confirm the support/refund wording is visible before publishing.
- [ ] Complete a test purchase and verify receipt, reply-to, filenames and hashes.

## Lemon Squeezy

- [ ] Use the values and copy in `LEMON_SQUEEZY_LISTING.md`.
- [ ] Select the correct downloaded-software/source-code tax category with professional
      tax advice.
- [ ] Upload the eight `lemon-squeezy/` images in numeric order.
- [ ] Enable product media and product description in hosted checkout.
- [ ] Add the approved confirmation-modal and receipt copy.
- [ ] Complete a test-mode purchase and verify receipt, reply-to, filenames and hashes.

## Legal/account decisions

- [ ] Have qualified counsel complete the governing-law and dispute-forum fields in
      `LICENSE.txt`; no jurisdiction has been invented in the release.
- [ ] Confirm whether a postal address is legally required for the seller and sales
      channels.
- [ ] Confirm the selected tax category and the seller's tax registrations.
- [ ] Confirm the storefront account display name is **Prayas IT Consulting Services**.
- [ ] Confirm the support/reply address is **support.prayasit@gmail.com**.

The marketing copy, support/refund wording, confirmation text, receipt text, image
dimensions, captions and upload order are complete. The unchecked items above require a
seller account, professional legal/tax decision, or live/test checkout and cannot be
truthfully completed from a local release workspace.
