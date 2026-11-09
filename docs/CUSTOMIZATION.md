# Customization

Recipes for the changes people actually make. Each one says which file to open and what
will break if you get it wrong.

After any change: `npm run typecheck && npm test && npm run lint`.

---

## Rename the app

1. **`app.json`** - `expo.name`, `expo.slug`, `expo.scheme`, `expo.web.name`,
   `expo.web.shortName`, `ios.bundleIdentifier`, `android.package`.
   The bundle id and package **must** be yours before you build for a store.
2. **`package.json`** - `name`, `description`, `author`.
3. Search the source for `Ledgerly` and replace the user-facing strings. The ones that
   matter are in `src/screens/OverviewScreen.tsx`, `src/screens/SettingsScreen.tsx`,
   `src/components/AppLogo.tsx` and `src/app/+html.tsx`.
4. **`src/data/storage.ts`** - `STORAGE_KEY`. Only change this before you ship. Changing
   it in an update makes every existing user look like a first run.

## Change the colours

Everything is in **`src/theme/tokens.ts`**: `lightPalette`, `darkPalette`, `spacing`,
`radius`, `typography`. No component hard-codes a colour; they all read from
`useTheme()`.

If you change the brand colours, also update:
- `app.json` - `web.themeColor`, `web.backgroundColor`, the `expo-splash-screen` plugin
  colours, and `android.adaptiveIcon.backgroundColor`.
- `assets/source/*.svg` and the palette table in `assets/source/README.md`.
- `scripts/render-icons.mjs` - the `FOREST` / `CANVAS` / `AMBER` constants.
- `src/services/pdfHtml.ts` - `CLASSIC_CSS` and `MODERN_CSS` carry their own hex values,
  because the PDF is rendered outside React and has no access to the theme.
- `src/app/+html.tsx` - `BACKGROUND_CSS`, which prevents a white flash before hydration.

Then run `npm run assets:icons`.

## Replace the icons

The originals are editable SVGs in `assets/source/`. Edit them, then:

```sh
npm run assets:icons
```

`scripts/render-icons.mjs` re-renders all six PNGs using only Node's standard library.
It understands rounded rectangles, which is all the supplied artwork uses. If you draw
something more complex, export the PNGs with a real vector tool instead - see
`assets/source/README.md` for commands - and just stop using the script.

Android adaptive icon foreground artwork must stay inside the centre 66% of the canvas,
or launchers will clip it.

## Add a currency

1. **`src/domain/types.ts`** - add the code to `Currency` and `CURRENCIES`.
2. **`src/domain/money.ts`** - add entries to `LOCALES` and `CURRENCY_SYMBOLS`.
3. Run `npm run typecheck`. Everything that needed updating is now a compile error,
   because both maps are `Record<Currency, string>`.

The dashboard, filters, segmented controls and schema validation all read from
`CURRENCIES`, so they pick it up automatically.

**Do not** add a currency conversion feature without thinking it through. The dashboard
deliberately refuses to sum across currencies; see `src/domain/dashboard.ts`.

## Add or change a language

The shipped languages are English (`en`, default), Hindi (`hi`) and Spanish (`es`).

1. Add the language code to `Language` in `src/domain/types.ts`.
2. Add its native label to `LANGUAGES` in `src/i18n/messages.ts`.
3. Extend every catalogue entry and every dynamic rule in `messages.ts`.
4. Add translated-PDF and persistence assertions to `tests/i18n.test.ts`.
5. Test the narrowest supported device. Longer labels can expose clipping even when
   TypeScript and unit tests pass.

Do not translate user-entered names, addresses, notes, catalog descriptions or line
items. Shared components opt out of automatic localization for those values. Document
codes (`INV`, `EST`), currency codes, filenames and the Ledgerly brand also remain
stable.

`AppData.language` is backward-compatible: the runtime schema defaults missing values
to English. If you rename or remove a language code, write a migration before changing
that contract.

For PDF typography, keep system Devanagari fallbacks and the Hindi no-letter-spacing
rules in `src/services/pdfHtml.ts`. Never add a remote font: printable documents must
remain fully offline.

## Change the tax or discount maths

All of it is in **`src/domain/money.ts`**, in `calcTotals`.

The shipped convention is discount-first:

```ts
discount = round(subtotal * discountRate)
taxable  = subtotal - discount
tax      = round(taxable * taxRate)
total    = taxable + tax
```

To tax before discounting, swap the order in `calcTotals`. Everything else - the editor
preview, the PDF, the dashboard, stored totals - calls this one function, so there is
exactly one place to change.

**Update `tests/money.test.ts` to match.** If you change the maths and the tests still
pass, your tests are not testing the maths.

### Per-line tax

Not supported, and it is more than a one-line change. You would need to:
1. Add `taxBp` to `LineItem` in `types.ts`.
2. Change `calcTotals` to sum per-line tax, and decide how the document-level discount
   interacts with it.
3. Add the field to `parseLine` in `src/data/schema.ts` **and bump `SCHEMA_VERSION`**,
   with a migration for version 1 files.
4. Update the editor, the PDF totals block and the tests.

## Change the number format

**`src/domain/documents.ts`**:

```ts
export const docNumber = (prefix: string, n: number) => `${prefix}-${String(n).padStart(4, '0')}`;
```

For `INV-2026-0001`, pass the year in or read it from `ctx.today`. Keep two properties:
the result must be **unique** and **monotonic**, otherwise `parseAppData`'s
"never reissue a used number" guard in `src/data/schema.ts` cannot parse your format and
will stop protecting you. That guard reads `Number(number.slice(prefix.length + 1))`.

Prefixes themselves are already user-editable in Settings.

## Change a PDF layout

**`src/services/pdfHtml.ts`**. `classicBody()` and `modernBody()` build the markup;
`BASE_CSS` plus `CLASSIC_CSS` / `MODERN_CSS` style it.

Rules you must not break:

- **Escape everything from the user.** Use `escapeHtml()` or `escapeMultiline()` on
  every interpolated value. `tests/pdf.test.ts` injects `</style><script>` into every
  field and asserts none of it survives.
- **No remote resource.** No `<link>`, no `<script>`, no `@import`, no `http://`. The
  tests assert this. A remote font would break export on a plane and leak the fact that
  a document was opened.
- Keep `display: table-header-group` on `thead` and `page-break-inside: avoid` on rows,
  or long documents will print badly.

### Add a third layout

1. Add it to `Template` in `src/domain/types.ts`.
2. Write `yourBody()` and `YOUR_CSS`, and add a branch in `renderDocumentHtml`.
3. Add it to the `TEMPLATES` array in `src/screens/DocumentEditorScreen.tsx` and to the
   segmented control in `src/screens/DocumentDetailScreen.tsx`.
4. Add it to the `for (const template of [...])` loop in `tests/pdf.test.ts` - the
   escaping and self-containment tests then cover it automatically.

Old documents keep `template: 'classic'`; `parseDoc` defaults unknown values safely.

## Change the demo data

**`src/data/demo.ts`**. `DEMO_CUSTOMERS`, `DEMO_CATALOG` and `DEMO_DOCS` are plain data.
`DEMO_DOCS` entries use `issueOffset` in days relative to "today", so the sample book
always has something paid, something overdue and something due soon.

Keep it **deterministic**: no `Math.random()`, no `new Date()`. Ids come from
`sequentialIdFactory`, dates from `addDays(today, ...)`. `tests/storage.test.ts` asserts
that two builds for the same day are byte-identical.

Keep it **obviously synthetic**. The names use `.example` domains, and the app shows a
"this is sample data" banner driven by `AppData.sampleData`.

To ship with an empty book instead, change the first-run branch in
`src/data/store.tsx`:

```ts
const seeded = buildDemoData(todayString());   // -> emptyData()
```

## Change the storage limits

**`src/domain/types.ts`** - `LIMITS`. These are enforced in both the domain layer and
`src/data/schema.ts`, so raising them in one place is not enough; `LIMITS` is the single
source both read.

Be careful. The whole book is serialised to JSON on every save. At the shipped limits a
snapshot is a few hundred KB, which AsyncStorage handles comfortably. Raising
`documents` to 50,000 would make every keystroke-triggered save expensive and could hit
the Android SQLite row limit behind AsyncStorage. If you need that scale, move to
`expo-sqlite` - see `docs/KNOWN_LIMITATIONS.md`.

## Add a field to a stored record

Worked example: a VAT number on a client.

1. **`src/domain/types.ts`** - add `vatNumber: string` to `Customer`.
2. **`src/domain/customers.ts`** - add it to `CustomerForm`, `emptyCustomerForm`,
   `customerToForm`, `validateCustomer` and `saveCustomer`.
3. **`src/data/schema.ts`** - add it to `parseCustomer`. Use
   `optStr(v.vatNumber, 'path', 40)` so **existing stored data still loads**; a bare
   `str()` would reject every snapshot written before your change.
4. **`src/data/demo.ts`** - add it to `DEMO_CUSTOMERS`.
5. **`src/screens/ClientEditorScreen.tsx`** - add a `TextField`.
6. Run `npm run typecheck`. Anything you missed is now a compile error.

**When do I bump `SCHEMA_VERSION`?** Only when old data can no longer be read correctly
by the new code. Adding an optional field is backward compatible, so leave it alone.
Renaming or re-meaning a field is not - bump it, and add a migration before
`parseAppData` in `parseEnvelope`.

## Change the storage backend

Everything funnels through the `KeyValueStore` interface in `src/data/storage.ts`:

```ts
interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}
```

`src/data/asyncStorage.ts` is the only file that imports AsyncStorage. To move to
`expo-secure-store`, MMKV or a file on disk, write one new adapter. The serialisation,
queueing, validation and error handling do not change, and `MemoryStore` keeps the tests
working.

## Add a screen

1. Implement it in `src/screens/YourScreen.tsx` using `<Screen>`, `<Card>` and the
   existing primitives.
2. Add a route file in `src/app/` that reads params and renders it, nothing more.
3. If it should be a tab, add it to `src/app/(tabs)/_layout.tsx`; otherwise register it
   in the `<Stack>` in `src/app/_layout.tsx` so it gets a title.
4. Give every interactive element a stable `testID` and an `accessibilityLabel`.

## Conventions worth keeping

- **Pure rules in `src/domain`.** No React import, no I/O. It is why the tests are fast
  and trustworthy.
- **Return `Result`, do not throw**, for anything a user can cause.
- **Never mutate `AppData`.** Return a new object. The store diffs by reference.
- **Every control gets a `testID` and an `accessibilityLabel`**, and a minimum 44-48pt
  touch target.
- **Never claim success you have not verified.** If a write failed, say so.
