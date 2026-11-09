# Architecture

How Ledgerly is put together, and why. Read this before you make a structural change.

---

## The one rule

**Dependencies point inwards. `src/domain` depends on nothing.**

```
  src/app  (Expo Router routes - thin)
      |
      v
  src/screens ------> src/components ---> src/theme
      |                    |
      |                    `-----------> src/i18n
      |      \
      |       `-----> src/services  --->  src/domain
      v                                      ^
  src/data  -------------------------------- '
```

- `src/domain` imports no React, no React Native, no storage, no Expo module.
- `src/data` and `src/services` may import `domain`, never `screens` or `components`.
- `src/app` contains routes only. Every route file is a few lines that reads its params
  and renders a screen from `src/screens`.

This is what makes the business rules testable under plain Node with `node:test`, with
no renderer, no mocking framework and no native module shims.

## Layers

### `src/domain` - pure rules

| File | Responsibility |
| --- | --- |
| `types.ts` | Shared data shapes and the limits (`LIMITS`, `MAX_*`) |
| `money.ts` | Rounding, totals, parsing and formatting |
| `dates.ts` | Date validation, arithmetic, month buckets, email validation |
| `documents.ts` | Document lifecycle: save, issue, pay, void, delete, duplicate, convert |
| `customers.ts` | Client CRUD and archive rules |
| `catalog.ts` | Catalog CRUD |
| `profile.ts` | Business profile and numbering settings |
| `dashboard.ts` | Per-currency aggregation for the Overview screen |
| `search.ts` | Document and client filtering |
| `ids.ts` | Id generation (plus a deterministic factory for tests and demo data) |

Every mutating function has the same shape:

```ts
(data: AppData, ...args, ctx: Ctx) => Result<{ data: AppData; ... }>
```

It takes the whole book, returns a **new** book, and never throws for an expected
problem - it returns `{ ok: false, error }` with a message written for the user.

`Ctx` carries `now`, `today` and `newId`. Injecting them instead of calling
`Date.now()` and `Math.random()` inside the rules is what makes the tests deterministic.

### `src/data` - persistence

| File | Responsibility |
| --- | --- |
| `schema.ts` | Runtime validation of anything crossing a trust boundary |
| `storage.ts` | `SnapshotStorage`: versioned envelope, serialized writes, safe load. Plus `MemoryStore` for tests |
| `asyncStorage.ts` | The one place AsyncStorage is touched |
| `demo.ts` | The deterministic sample book and `emptyData()` |
| `backup.ts` | Export serialisation and validated import with a preview |
| `store.tsx` | React context: state, `mutate()`, persistence, error surfacing |

### `src/services` - platform edges

| File | Responsibility |
| --- | --- |
| `pdfHtml.ts` | HTML generation and escaping. Pure and fully testable |
| `documentExport.ts` / `.web.ts` | PDF export and printing |
| `fileTransfer.ts` / `.web.ts` | Saving and picking text files |
| `types.ts` | The shared outcome contracts |

Platform differences live in `.web.ts` files that Metro picks automatically. Both files
export the same names and are both type-checked. The alternative - `Platform.OS`
branches inside one file - would ship the native code to the web bundle and vice versa.
The web export confirms the split works: `"Opened your browser print dialog"` appears in
the web bundle and the native-only strings do not.

### `src/i18n` - presentation language

`messages.ts` is a React-free, typed catalogue for English, Hindi and Spanish. English
phrases are stable lookup keys; Hindi and Spanish entries are compile-time-complete.
Dynamic rules handle counts, status labels, dates, document numbers and accessibility
sentences without translating customer/business content.

`I18nProvider.tsx` reads the persisted `AppData.language` and exposes `t()` plus
React-node translation to shared UI primitives. The provider sits between the store and
the theme:

```
SafeAreaProvider -> StoreProvider -> I18nProvider -> ThemeProvider -> Router
```

The language is an optional backward-compatible field at the schema boundary. Old
snapshots and backups default to English; new backups include the selected language.
PDF HTML receives the same language explicitly, so printable labels do not depend on
ambient React state.

## Key decisions

### Money is integers, and the maths uses BigInt

Money is `cents`, quantity is `quantityMilli` (x1000). No float ever holds a price.

`quantityMilli * unitPriceCents` can reach `1e8 * 1e8 = 1e16`, past `Number.MAX_SAFE_INTEGER`
(about `9.0e15`), where ordinary JS arithmetic silently loses precision. So
`lineAmountCents` promotes to `BigInt`, rounds half-up with the
`(n*2 + d) / (d*2)` trick, and converts back.

Each line is rounded **before** summing, so the printed line amounts add up to the
printed subtotal exactly. A customer who adds up the column with a calculator gets the
same answer the PDF shows.

Discount applies before tax:

```
subtotal  = sum(round(qty * price))
discount  = round(subtotal * discountRate)
taxable   = subtotal - discount
tax       = round(taxable * taxRate)
total     = taxable + tax
```

This is a configurable convention, not any country's tax law.

### Snapshots, not references

A `Doc` stores `customer` and `business` as **copies** of the name, email and address.
It holds `customerId` only to find the live record for convenience.

Once a document is issued, those copies are frozen. Rename a client, move offices,
rebrand - a document the customer already received does not change. This is why
`saveDraft` refuses to touch anything that is not a draft, and why "edit" on an issued
document means "duplicate into a new draft".

Those snapshots carry exactly three fields. A regression test asserts it, because an
earlier version of the demo builder spread whole records in and leaked private notes,
archive flags and the numbering counters into every document and every exported backup.

### Idempotence everywhere a user can double-tap

Three separate mechanisms, because one is not enough:

1. **A caller-supplied id.** The editor generates the document id once when it opens
   (`useStableValue`) and passes the same id to every save. A second save updates the
   same record instead of inserting a duplicate.
2. **Status guards in the domain.** `issueDocument` on an already-issued document
   returns the same state and reports `allocated: false`, so no number is burned.
   `convertEstimate` follows `convertedInvoiceId` and reports `created: false`.
3. **A re-entrancy guard in the UI.** `useAction` flips a **ref** synchronously, before
   React has a chance to re-render. A `busy` state flag alone would not help: both taps
   in the same frame would read `busy === false`.

### Numbering

Allocated once, at issue, from `nextInvoiceNumber` / `nextEstimateNumber`. Drafts carry
no number at all, so a deleted draft never leaves a gap.

On restore, `parseAppData` raises the counters above the highest number already present
in the file. A hand-edited or older backup therefore cannot reissue a number that is
already printed on something a customer has.

### Persistence: one key, serialized writes

`SnapshotStorage` writes the whole book under one key inside a versioned envelope:

```json
{ "schemaVersion": 1, "app": "ledgerly", "savedAt": "...", "data": { ... } }
```

- **Serialized**: saves go through a promise chain. Without it, two in-flight
  AsyncStorage writes can land out of order and an older snapshot can overwrite a newer
  one. Bursts are collapsed, so only the newest pending snapshot is actually written,
  and every caller's promise resolves only once that write has committed.
- **One key**: the dataset is bounded and small, and a single write is the closest thing
  to atomic AsyncStorage offers. Per-entity keys could tear across a crash.
- **A failed write rejects** and does not poison the queue. The store surfaces the error
  in a banner. The app never says "saved" when it did not save.

`store.tsx` keeps the authoritative book in a **ref**, not in state. React state updates
are batched, so two mutations in one tick would both read a stale `state.data` and the
second would silently discard the first.

### Validation at the boundary

`JSON.parse` returns `any`. TypeScript disappears at runtime. So every byte that comes
from storage or from a user-supplied file goes through `parseAppData`, which is strict
and total: a fully normalised `AppData`, or a readable error. There is no partial
restore - a half-restored ledger is worse than a clear failure.

It also **recomputes every total** from the line items, so an edited file cannot claim
an amount its own lines do not produce.

When the stored snapshot fails validation the app shows `DataErrorScreen` and
deliberately **does not overwrite it**, because a backup or a later version might still
recover it.

### `overdue` is derived

Never stored. `displayStatus(doc, today)` computes it. A stored flag would need a
background job to stay true as the clock moves, and would be wrong every time the app
was closed overnight.

### Per-currency aggregation

`summarize()` returns one bucket per currency. There is no grand total across
currencies, because producing one would need an exchange rate the app does not have and
will not fetch. The Overview shows a currency selector when more than one bucket exists,
and a line of copy explaining why.

### The chart uses plain views

Each bar is a `View` with a percentage height. No charting library, no SVG runtime, no
extra native module - and identical rendering on all three platforms. The whole chart
carries one summarising accessibility label, because twelve unlabelled rectangles help
nobody.

## Data flow of one save

```
 User taps "Save draft"
   |
 1 useAction: ref guard flips -> second tap is ignored
   |
 2 parseDocForm(form)            pure: strings -> typed input + field errors
   |                             (errors -> banner + inline messages, stop)
 3 store.mutate(fn)
   |
 4 saveDraft(dataRef.current, input, docId, ctx)    pure: returns a NEW AppData
   |                             (ok:false -> banner, stop)
 5 persist(next)
   |  dataRef.current = next      so the next mutation sees it immediately
   |  setState({ data, saving })  UI updates optimistically
   |
 6 SnapshotStorage.save(next)
   |  queued behind any in-flight write
   |  validate-free fast path: data is already typed, we built it
   |  JSON.stringify(envelope) -> AsyncStorage.setItem
   |
 7a resolved -> saving:false, saveError:null, lastSavedAt set
 7b rejected -> saving:false, saveError:"Could not save your data: ..."
   |            banner shown; the in-memory book keeps the change so the
   |            user can retry without retyping
   |
 8 router.replace('/document/<id>')
```

Cancellation path: if the user navigates away mid-save, the write still completes (it is
not tied to the component), but `useAction` and the store both check a mounted ref
before calling `setState`.

## Navigation

Expo Router, file-based, routes in `src/app`:

```
src/app/
|- _layout.tsx            providers + Stack; shows Loading / DataErrorScreen
|- +html.tsx              web document shell (title, theme colour, scroll reset)
|- +not-found.tsx
|- (tabs)/
|  |- _layout.tsx         bottom tabs
|  |- index.tsx           Overview
|  |- documents.tsx
|  |- clients.tsx
|  '- settings.tsx
|- document/[id].tsx      detail / preview / actions
|- document/edit.tsx      ?id=<id> edits a draft, ?kind=invoice|estimate creates
|- client/[id].tsx        "new" creates
|- catalog/index.tsx
|- catalog/[id].tsx       "new" creates
'- backup.tsx
```

Provider order in the root layout is deliberate:
`SafeAreaProvider` -> `StoreProvider` -> `ThemeProvider`. The theme is persisted inside
the store, so the theme provider has to read from it.

## Testing

`npm test` runs `tsx --test tests/*.test.ts` - Node's built-in runner, no Jest, no
transform config, no native mocks.

| File | Covers |
| --- | --- |
| `money.test.ts` | Rounding, BigInt precision, discount-before-tax, strict parsing, formatting |
| `documents.test.ts` | Lifecycle, idempotent save/issue/convert, numbering, immutable snapshots, derived overdue |
| `dashboard.test.ts` | Per-currency aggregation, chart buckets, search and filtering |
| `storage.test.ts` | Round-trip, serialized writes, write failure, corrupt and foreign data, backup validation, atomic restore, demo determinism |
| `pdf.test.ts` | HTML escaping against injected markup, offline self-containment, both layouts, multi-page structure |
| `records.test.ts` | Dates, email, clients, catalog, profile, and the snapshot-leak regression |

Components and screens are not unit-tested. That is a deliberate trade: the rules that
can silently corrupt someone's books are covered thoroughly, and the UI is verified by
running it. If you add a complex component, add `@testing-library/react-native`
yourself - nothing in the architecture stops you.
