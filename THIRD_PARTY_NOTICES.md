# Third-party notices

Ledgerly is built on open-source software. This file lists every package Ledgerly
declares directly, with the licence **read from the installed package** in
`node_modules`, not assumed.

Verified on **2026-11-07** against the dependency tree pinned in `package-lock.json`
(Node 24.18.0, npm 11.16.0). To re-verify after you change dependencies, inspect the
`license` field and the `LICENSE` file inside each package directory.

Each project remains the property of its authors and is used under its own licence. Your
Ledgerly licence (see `LICENSE.txt`) does not alter, replace or restrict any of these
rights.

---

### Runtime dependencies

| Package | Version | Licence | Licence text verified at |
| --- | --- | --- | --- |
| `@expo/metro-runtime` | 58.0.17 | MIT | `node_modules/@expo/metro-runtime/LICENSE` |
| `@expo/vector-icons` | 15.1.1 | MIT | `node_modules/@expo/vector-icons/LICENSE` |
| `@react-native-async-storage/async-storage` | 2.2.0 | MIT | `node_modules/@react-native-async-storage/async-storage/LICENSE` |
| `expo` | 58.0.23 | MIT | `node_modules/expo/LICENSE` |
| `expo-asset` | 58.0.20 | MIT | `node_modules/expo-asset/LICENSE` |
| `expo-constants` | 58.0.15 | MIT | `node_modules/expo-constants/LICENSE` |
| `expo-document-picker` | 58.0.4 | MIT | `node_modules/expo-document-picker/LICENSE` |
| `expo-file-system` | 58.0.13 | MIT | `node_modules/expo-file-system/LICENSE` |
| `expo-font` | 58.0.11 | MIT | `node_modules/expo-font/LICENSE` |
| `expo-linking` | 58.0.16 | MIT | `node_modules/expo-linking/LICENSE` |
| `expo-print` | 58.0.8 | MIT | `node_modules/expo-print/LICENSE` |
| `expo-router` | 58.0.30 | MIT | declared in `package.json` |
| `expo-sharing` | 58.0.22 | MIT | `node_modules/expo-sharing/LICENSE` |
| `expo-splash-screen` | 58.0.13 | MIT | `node_modules/expo-splash-screen/LICENSE` |
| `expo-status-bar` | 58.0.4 | MIT | `node_modules/expo-status-bar/LICENSE` |
| `react` | 19.3.0 | MIT | `node_modules/react/LICENSE` |
| `react-dom` | 19.3.0 | MIT | `node_modules/react-dom/LICENSE` |
| `react-native` | 0.88.1 | MIT | `node_modules/react-native/LICENSE` |
| `react-native-safe-area-context` | 5.11.1 | MIT | `node_modules/react-native-safe-area-context/LICENSE` |
| `react-native-screens` | 4.30.1 | MIT | `node_modules/react-native-screens/LICENSE` |
| `react-native-web` | 0.21.4 | MIT | `node_modules/react-native-web/LICENSE` |

### Development dependencies

These are used to build, check and test the template. **None of them is part of
any application binary you ship.**

| Package | Version | Licence | Licence text verified at |
| --- | --- | --- | --- |
| `@types/node` | 26.6.6 | MIT | `node_modules/@types/node/LICENSE` |
| `@types/react` | 19.3.0 | MIT | `node_modules/@types/react/LICENSE` |
| `eslint` | 9.39.5 | MIT | `node_modules/eslint/LICENSE` |
| `eslint-config-expo` | 58.0.4 | MIT | `node_modules/eslint-config-expo/LICENSE` |
| `expo-doctor` | 1.21.6 | MIT | `node_modules/expo-doctor/LICENSE` |
| `tsx` | 4.23.15 | MIT | `node_modules/tsx/LICENSE` |
| `typescript` | 6.0.3 | Apache-2.0 | `node_modules/typescript/LICENSE.txt` |

---

## Transitive dependencies

The full installed tree at the time of verification contained **781 packages**. Their
licence distribution, counted from each package's own `package.json`:

| Licence | Packages |
| --- | --- |
| MIT | 688 |
| ISC | 39 |
| Apache-2.0 | 20 |
| BSD-2-Clause | 9 |
| BSD-3-Clause | 8 |
| BlueOak-1.0.0 | 6 |
| MIT OR CC0-1.0 | 2 |
| Unlicense | 2 |
| MPL-2.0 | 2 |
| Python-2.0 | 1 |
| CC-BY-4.0 | 1 |
| MIT OR Apache-2.0 | 1 |
| 0BSD | 1 |
| BSD-3-Clause OR GPL-2.0 | 1 |

All of these are permissive or weak-copyleft. **No strong copyleft licence (GPL, AGPL)
is imposed on your application.**

Four entries are worth a specific note:

- **`lightningcss` and `lightningcss-darwin-arm64` (MPL-2.0).** A CSS transformer used by
  Metro at **build time**. MPL-2.0 is file-level copyleft: it obliges you to publish
  changes you make *to those files*, which a normal consumer never makes. It places no
  obligation on your own source code.
- **`caniuse-lite` (CC-BY-4.0).** A browser-support **data set** used by `browserslist`
  at build time. Attribution is satisfied by this notices file.
- **`argparse` (Python-2.0).** A build-time argument parser. The Python Software
  Foundation Licence is permissive and GPL-compatible; it requires only that the
  copyright notice is retained, which this file does.
- **One package in the tree is `BSD-3-Clause OR GPL-2.0` dual-licensed.** Where a
  package offers a choice, Ledgerly and apps built from it rely on the permissive
  (BSD-3-Clause) option.

To produce a full machine-readable inventory for your own compliance records:

```sh
npm ls --all --json > dependency-tree.json
npx --yes license-checker-rseidelsohn --json > licenses.json
```

> `license-checker-rseidelsohn` is not a dependency of this template and is not bundled
> with it. The command above downloads it on demand.

## Licence texts

The complete text of every licence is distributed inside the corresponding package in
`node_modules`, at the path shown in the tables above. Those files are the authoritative
source. The most common ones are reproduced here for convenience.

### The MIT License

```
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

Copyright for the Expo packages (`expo`, `expo-*`, `@expo/*`) is held by
650 Industries, Inc. The file `licenses/expo-scaffold-MIT.txt` is Expo's own MIT
licence, inherited from the `create-expo-app` scaffold this project was generated from.
It covers the scaffold code, not Ledgerly's own source - see `LICENSE.txt` for that.

### Apache License 2.0

`typescript` is licensed under Apache-2.0. The full text, including the NOTICE
requirements, ships at `node_modules/typescript/LICENSE.txt`. TypeScript is a
**development** dependency: it compiles and type-checks the source and is not part of
any application binary you ship.

### Fonts and icons

Ledgerly's UI icons come from `@expo/vector-icons` (MIT), and **only the Feather set is
used**. That package vendors `react-native-vector-icons`, whose licence is verified at
`node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/LICENSE`
(MIT, copyright 2015 Joel Arvidsson). The font file itself ships at
`.../vendor/react-native-vector-icons/Fonts/Feather.ttf`.

> Upstream, the Feather icon set is published by Cole Bemis at
> https://github.com/feathericons/feather. That upstream licence text is **not** bundled
> inside `node_modules`, so it could not be verified from the installed tree. Confirm it
> directly at the source above if your compliance process requires the original text.

No remote font is downloaded at any point, and no font file is embedded in the generated
PDF HTML - the PDF layouts use a system font stack, so the exported document carries no
third-party font at all.

## Original assets

The Ledgerly name, the "L" ledger mark, all SVG artwork in `assets/source/`, the colour
palette, the PDF layouts, the demo dataset and all source code outside `node_modules`
are original work created for this template. No competitor asset, stock image or
third-party icon file has been copied into this project.
