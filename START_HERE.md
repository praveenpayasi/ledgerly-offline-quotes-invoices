# Start here

Welcome to **Ledgerly - Offline Quotes & Invoices Starter**, v1.0.0.

This is a commercial React Native / Expo source-code template for developers who build
small business apps. It is a complete, working app, not a scaffold with placeholders.

Give yourself about 15 minutes for this page.

---

## 1. Check your tools

| Tool | Version this release was built and tested with |
| --- | --- |
| Node.js | **24.18.0** |
| npm | **11.16.0** |
| Expo SDK | **58** (`expo@58.0.23`) |
| React Native | **0.88.1** |
| React | **19.3.0** |
| TypeScript | **6.0.3** |
| OS used for the build | macOS 26.5.2 (arm64) |
| Android release check | **Android 15 / API 35**, arm64-v8a physical test phone |
| iOS release check | **iOS 26.5**, iPhone 17 Pro Simulator |
| Web runtime check | Chromium, production static export |

Node 20.19+ or 22.12+ should also work; 24.18.0 is what was actually used. Anything
older than Node 20.19 will not run the Expo 58 CLI.

You do **not** need Xcode or Android Studio to run the web version or the tests.

## 2. Install

From the project root, use the frozen lockfile so you get exactly the versions this
release was tested with:

```sh
npm ci
```

> Use `npm ci`, not `npm install`. `npm ci` installs the exact tree in
> `package-lock.json`. Do not delete the lockfile.

## 3. Prove it works before you change anything

```sh
npm run typecheck     # TypeScript, strict mode
npm test              # 110 unit tests (node:test via tsx)
npm run lint          # expo lint
npx expo-doctor       # dependency and config checks
npm run export:web    # static web build into dist/
```

All five should pass on a clean install. If one fails, diagnose the actual environment,
dependency, or source change before going further.

## 4. Run it

```sh
npm run web       # fastest way to look around; opens in your browser
npm start         # dev server, then press a / i / w
```

On a phone, Expo Go is enough to try it. The moment you add a library with native code
you will need a development build (`npx expo run:android`, `npx expo run:ios`, or
`eas build --profile development`).

For the production web export:

```sh
npm run export:web
```

Deploy `dist/` behind a static host that maps clean routes such as `/clients` to
`clients.html` and dynamic routes such as `/document/123` to
`document/[id].html`. The separately supplied `demo-web.zip` contains a small
route-aware local server and exact serving instructions. A plain
`python -m http.server` is not sufficient for refreshed dynamic routes.

## 5. What you are looking at

The app opens on a **clearly labelled sample book** for an invented business called
*Alder Studio*. Every client, price and document in it is made up. There is a banner
saying so on the Overview and Settings screens.

**Settings -> Reset to an empty book** deletes all of it and gives you a clean start.
That is the first thing a real user should do.

Try this tour:

1. **Overview** - outstanding money, a six-month paid/outstanding chart, recent documents.
2. **Documents** - search and filter, then open an invoice.
3. Open a **draft**, tap **Issue**, and watch it get a number and freeze.
4. Try to edit it afterwards. You cannot. Use **Duplicate as draft** instead.
5. Open an **estimate** and **Convert to invoice**. Do it twice: the second time it
   reopens the same invoice instead of making a new one.
6. **Export PDF** on a document, and switch between the Classic and Modern layouts.
7. **Settings -> Language** - switch between English, हिन्दी and Español. Relaunch the
   app and export a PDF to see that both UI and printable labels keep the choice.
8. **Settings -> Backup and restore -> Export**, then import the file back.

## 6. Make it yours

Read [`docs/CUSTOMIZATION.md`](docs/CUSTOMIZATION.md). The short version:

| Want to change | Go to |
| --- | --- |
| App name, bundle id, icons | `app.json`, `assets/source/*.svg` |
| Colours, spacing, type scale | `src/theme/tokens.ts` |
| Currencies | `src/domain/types.ts` (`CURRENCIES`) |
| Tax / discount maths | `src/domain/money.ts` |
| PDF layouts | `src/services/pdfHtml.ts` |
| Demo data | `src/data/demo.ts` |
| Languages and translations | `src/i18n/messages.ts` |

## 7. Before you ship

- Re-export the PNG icons: `npm run assets:icons` (or use your own artwork).
- Set your own `ios.bundleIdentifier` and `android.package` in `app.json`.
- Read [`docs/KNOWN_LIMITATIONS.md`](docs/KNOWN_LIMITATIONS.md) in full. It is honest
  about what this template does not do.
- Read [`LICENSE.txt`](LICENSE.txt). You may ship apps built from this source, free or
  paid. You may not resell the template itself. The governing-law field remains an
  owner-review item and should be completed with qualified legal advice before sale.
- Signing keys, store accounts and app review are yours. See
  [`docs/KNOWN_LIMITATIONS.md`](docs/KNOWN_LIMITATIONS.md#release-and-signing).

## Where everything is

```
.
|- START_HERE.md            <- you are here
|- README.md                 feature list and commands
|- LICENSE.txt               your rights to this source
|- licenses/
|  '- expo-scaffold-MIT.txt  scoped create-expo-app scaffold attribution
|- CHANGELOG.md
|- THIRD_PARTY_NOTICES.md    verified licences of every dependency
|- BUILD_RESULT.md           exactly which checks were run for this release
|- app.json                  Expo config
|- docs/
|  |- ARCHITECTURE.md        how the code is organised and why
|  |- CUSTOMIZATION.md       recipes for common changes
|  '- KNOWN_LIMITATIONS.md   scope, limits and honest caveats
|- assets/source/            editable SVG artwork
|- scripts/render-icons.mjs  regenerates the PNGs from that artwork
|- src/
|  |- app/        Expo Router routes (screens are thin wrappers)
|  |- components/ reusable UI primitives
|  |- data/       persistence, schema validation, demo data, backups
|  |- domain/     pure business rules, no React and no I/O
|  |- hooks/
|  |- i18n/       typed messages and language provider
|  |- screens/    the real screen implementations
|  |- services/   PDF HTML, print, share, file import/export
|  '- theme/      tokens and the theme provider
'- tests/         110 unit tests
```
