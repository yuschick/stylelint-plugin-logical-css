# Baseline: 2.1.1

Recorded by `npm run baseline` on 2026-12-29, with Node 24.15.0. Linting parts use Stylelint 18.3.0, so the plugin is the only difference between two baselines. The data behind each section is in the JSON file of the same name.

## Inventory

| Measure                       | Result                  |
| :---------------------------- | :---------------------- |
| Rules                         | 3                       |
| Fixable rules                 | 3                       |
| Deprecated rules              | 0                       |
| Rules with their own doc page | 0                       |
| Presets                       | `recommended` (3 rules) |

| Rule                                     | Fixable | Doc page | Presets     |
| :--------------------------------------- | :------ | :------- | :---------- |
| `logical-css/require-logical-keywords`   | Yes     |          | recommended |
| `logical-css/require-logical-properties` | Yes     |          | recommended |
| `logical-css/require-logical-units`      | Yes     |          | recommended |

## Bundle and install

What installing the plugin costs, without Stylelint, which is a peer dependency.

| Measure                  | Result                                                        |
| :----------------------- | :------------------------------------------------------------ |
| Tarball                  | 12.8 KB                                                       |
| Unpacked                 | 59.8 KB, 11 files                                             |
| Installed `node_modules` | 60.3 KB, 1 packages                                           |
| Shipped JavaScript       | 31.2 KB, 7.1 KB gzipped, 4 files                              |
| Runtime dependencies     | None                                                          |
| Module conditions        | `import`, `require`                                           |
| Type declarations        | Yes                                                           |
| Stylelint peer range     | `^14.0.0 \|\| ^15.0.0 \|\| ^16.0.0 \|\| ^17.0.0 \|\| ^18.0.0` |
| Node engines             | Not declared                                                  |

## Compatibility

What the published package does on the lowest and latest release of each Stylelint major it claims to support, loaded by name from a config file.

| Stylelint | Reports | Fixes | Error |
| :-------- | :------ | :---- | :---- |
| 14.0.0    | No      | No    |       |
| 14.16.1   | Yes     | No    |       |
| 15.0.0    | Yes     | No    |       |
| 15.11.0   | Yes     | No    |       |
| 16.0.0    | Yes     | No    |       |
| 16.26.1   | Yes     | Yes   |       |
| 17.0.0    | Yes     | Yes   |       |
| 17.16.0   | Yes     | Yes   |       |
| 18.0.0    | Yes     | Yes   |       |
| 18.3.0    | Yes     | Yes   |       |

## Tests

The version's own test suite, run from commit `7a8ba89`. The suite runs on the lowest and latest release of each Stylelint major the version claims to support.

| Stylelint        | Passed    | Failed |
| :--------------- | :-------- | :----- |
| 16.26.1 (locked) | 217 / 217 | 0      |
| 14.0.0           | 0 / 217   | 217    |
| 14.16.1          | 212 / 217 | 5      |
| 15.0.0           | 212 / 217 | 5      |
| 15.11.0          | 212 / 217 | 5      |
| 16.0.0           | 212 / 217 | 5      |
| 16.26.1          | 217 / 217 | 0      |
| 17.0.0           | 217 / 217 | 0      |
| 17.16.0          | 217 / 217 | 0      |
| 18.0.0           | 217 / 217 | 0      |
| 18.3.0           | 217 / 217 | 0      |

Why runs failed, with one example of each kind of error:

- **14.0.0:** 56 in `require-logical-keywords`, 131 in `require-logical-properties`, 30 in `require-logical-units`. `TypeError: Expected 'moduleId' to be of type 'string', got 'object'`
- **14.16.1:** 2 in `require-logical-keywords`, 2 in `require-logical-properties`, 1 in `require-logical-units`. `AssertionError: expected { Object (line, column, ...) } to match object { Object (text) }`
- **15.0.0:** 2 in `require-logical-keywords`, 2 in `require-logical-properties`, 1 in `require-logical-units`. `AssertionError: expected { Object (line, column, ...) } to match object { Object (text) }`
- **15.11.0:** 2 in `require-logical-keywords`, 2 in `require-logical-properties`, 1 in `require-logical-units`. `AssertionError: expected { Object (line, column, ...) } to match object { Object (text) }`
- **16.0.0:** 2 in `require-logical-keywords`, 2 in `require-logical-properties`, 1 in `require-logical-units`. `AssertionError: expected { Object (line, column, ...) } to match object { Object (text) }`

| Test file                    | Tests |
| :--------------------------- | :---- |
| `require-logical-keywords`   | 56    |
| `require-logical-properties` | 131   |
| `require-logical-units`      | 30    |

| Code covered by the tests | Result |
| :------------------------ | :----- |
| Statements                | 96.07% |
| Branches                  | 83.07% |
| Functions                 | 76.47% |
| Lines                     | 96.07% |

## Coverage

Every physical feature in the specifications that has a logical equivalent, and whether it is reported and fixed. "Stylelint" is its own `property-layout-mappings`, `unit-layout-mappings` and `value-keyword-layout-mappings` rules, set to `flow-relative`, on the same cases.

| Feature                      | Plugin reports | Plugin fixes | Stylelint reports | Stylelint fixes |
| :--------------------------- | :------------- | :----------- | :---------------- | :-------------- |
| Properties                   | 52 / 76        | 52 / 76      | 52 / 76           | 52 / 76         |
| Property names in values     | 0 / 4          | 0 / 4        | 4 / 4             | 4 / 4           |
| Shorthands in physical order | 0 / 10         | 0 / 10       | 10 / 10           | 10 / 10         |
| Keywords                     | 12 / 17        | 12 / 17      | 12 / 17           | 12 / 17         |
| Units                        | 10 / 10        | 10 / 10      | 10 / 10           | 10 / 10         |
| Anchor positioning           | 0 / 12         | 0 / 12       | 0 / 12            | 0 / 12          |
| Scroll snap and timelines    | 0 / 10         | 0 / 10       | 0 / 10            | 0 / 10          |
| At-rule conditions           | 0 / 9          | 0 / 9        | 0 / 9             | 0 / 9           |
| **Total**                    | 74 / 148       | 74 / 148     | 88 / 148          | 88 / 148        |

| Browsers with the logical form | Plugin reports | Plugin fixes | Stylelint reports | Stylelint fixes |
| :----------------------------- | :------------- | :----------- | :---------------- | :-------------- |
| Chrome, Firefox and Safari     | 72 / 114       | 72 / 114     | 86 / 114          | 86 / 114        |
| No browser yet                 | 2 / 23         | 2 / 23       | 2 / 23            | 2 / 23          |
| Some browsers                  | 0 / 11         | 0 / 11       | 0 / 11            | 0 / 11          |

### Not covered

| Physical                                                          | Logical                                                                      | Browsers                   | Plugin | Stylelint |
| :---------------------------------------------------------------- | :--------------------------------------------------------------------------- | :------------------------- | :----- | :-------- |
| `a { corner-top-left-shape: inherit }`                            | `a { corner-start-start-shape: inherit }`                                    | Some browsers              | missed | missed    |
| `a { corner-top-right-shape: inherit }`                           | `a { corner-start-end-shape: inherit }`                                      | Some browsers              | missed | missed    |
| `a { corner-bottom-right-shape: inherit }`                        | `a { corner-end-end-shape: inherit }`                                        | Some browsers              | missed | missed    |
| `a { corner-bottom-left-shape: inherit }`                         | `a { corner-end-start-shape: inherit }`                                      | Some browsers              | missed | missed    |
| `a { corner-top-shape: inherit }`                                 | `a { corner-block-start-shape: inherit }`                                    | Some browsers              | missed | missed    |
| `a { corner-right-shape: inherit }`                               | `a { corner-inline-end-shape: inherit }`                                     | Some browsers              | missed | missed    |
| `a { corner-bottom-shape: inherit }`                              | `a { corner-block-end-shape: inherit }`                                      | Some browsers              | missed | missed    |
| `a { corner-left-shape: inherit }`                                | `a { corner-inline-start-shape: inherit }`                                   | Some browsers              | missed | missed    |
| `a { background-position-x: inherit }`                            | `a { background-position-inline: inherit }`                                  | No browser yet             | missed | missed    |
| `a { background-position-y: inherit }`                            | `a { background-position-block: inherit }`                                   | No browser yet             | missed | missed    |
| `a { background-repeat-x: inherit }`                              | `a { background-repeat-inline: inherit }`                                    | No browser yet             | missed | missed    |
| `a { background-repeat-y: inherit }`                              | `a { background-repeat-block: inherit }`                                     | No browser yet             | missed | missed    |
| `a { border-top-clip: inherit }`                                  | `a { border-block-start-clip: inherit }`                                     | No browser yet             | missed | missed    |
| `a { border-top-radius: inherit }`                                | `a { border-block-start-radius: inherit }`                                   | No browser yet             | missed | missed    |
| `a { overflow-clip-margin-top: inherit }`                         | `a { overflow-clip-margin-block-start: inherit }`                            | No browser yet             | missed | missed    |
| `a { border-right-clip: inherit }`                                | `a { border-inline-end-clip: inherit }`                                      | No browser yet             | missed | missed    |
| `a { border-right-radius: inherit }`                              | `a { border-inline-end-radius: inherit }`                                    | No browser yet             | missed | missed    |
| `a { overflow-clip-margin-right: inherit }`                       | `a { overflow-clip-margin-inline-end: inherit }`                             | No browser yet             | missed | missed    |
| `a { border-bottom-clip: inherit }`                               | `a { border-block-end-clip: inherit }`                                       | No browser yet             | missed | missed    |
| `a { border-bottom-radius: inherit }`                             | `a { border-block-end-radius: inherit }`                                     | No browser yet             | missed | missed    |
| `a { overflow-clip-margin-bottom: inherit }`                      | `a { overflow-clip-margin-block-end: inherit }`                              | No browser yet             | missed | missed    |
| `a { border-left-clip: inherit }`                                 | `a { border-inline-start-clip: inherit }`                                    | No browser yet             | missed | missed    |
| `a { border-left-radius: inherit }`                               | `a { border-inline-start-radius: inherit }`                                  | No browser yet             | missed | missed    |
| `a { overflow-clip-margin-left: inherit }`                        | `a { overflow-clip-margin-inline-start: inherit }`                           | No browser yet             | missed | missed    |
| `a { transition: width 1s }`                                      | `a { transition: inline-size 1s }`                                           | Chrome, Firefox and Safari | missed | fixed     |
| `a { transition: margin-left 1s ease, opacity 2s }`               | `a { transition: margin-inline-start 1s ease, opacity 2s }`                  | Chrome, Firefox and Safari | missed | fixed     |
| `a { transition-property: height, border-top-color }`             | `a { transition-property: block-size, border-block-start-color }`            | Chrome, Firefox and Safari | missed | fixed     |
| `a { will-change: top }`                                          | `a { will-change: inset-block-start }`                                       | Chrome, Firefox and Safari | missed | fixed     |
| `a { margin: 1px 2px 3px 4px }`                                   | `a { margin-block: 1px 3px; margin-inline: 4px 2px }`                        | Chrome, Firefox and Safari | missed | fixed     |
| `a { padding: 1px 2px 3px 4px }`                                  | `a { padding-block: 1px 3px; padding-inline: 4px 2px }`                      | Chrome, Firefox and Safari | missed | fixed     |
| `a { scroll-margin: 1px 2px 3px 4px }`                            | `a { scroll-margin-block: 1px 3px; scroll-margin-inline: 4px 2px }`          | Chrome, Firefox and Safari | missed | fixed     |
| `a { scroll-padding: 1px 2px 3px 4px }`                           | `a { scroll-padding-block: 1px 3px; scroll-padding-inline: 4px 2px }`        | Chrome, Firefox and Safari | missed | fixed     |
| `a { inset: 1px 2px 3px 4px }`                                    | `a { inset-block: 1px 3px; inset-inline: 4px 2px }`                          | Chrome, Firefox and Safari | missed | fixed     |
| `a { border-color: red blue }`                                    | `a { border-block-color: red; border-inline-color: blue }`                   | Chrome, Firefox and Safari | missed | fixed     |
| `a { border-style: solid dotted }`                                | `a { border-block-style: solid; border-inline-style: dotted }`               | Chrome, Firefox and Safari | missed | fixed     |
| `a { border-width: 1px 2px }`                                     | `a { border-block-width: 1px; border-inline-width: 2px }`                    | Chrome, Firefox and Safari | missed | fixed     |
| `a { overflow: hidden auto }`                                     | `a { overflow-block: auto; overflow-inline: hidden }`                        | Chrome, Firefox and Safari | missed | fixed     |
| `a { overscroll-behavior: none contain }`                         | `a { overscroll-behavior-block: contain; overscroll-behavior-inline: none }` | Chrome, Firefox and Safari | missed | fixed     |
| `a { background-position: left top }`                             | `a { background-position: inline-start block-start }`                        | No browser yet             | missed | missed    |
| `a { mask-position: right bottom }`                               | `a { mask-position: inline-end block-end }`                                  | No browser yet             | missed | missed    |
| `a { object-position: left top }`                                 | `a { object-position: inline-start block-start }`                            | No browser yet             | missed | missed    |
| `a { background-repeat: repeat-x }`                               | `a { background-repeat: repeat-inline }`                                     | No browser yet             | missed | missed    |
| `a { background-repeat: repeat-y }`                               | `a { background-repeat: repeat-block }`                                      | No browser yet             | missed | missed    |
| `a { position-area: top }`                                        | `a { position-area: block-start }`                                           | Chrome, Firefox and Safari | missed | missed    |
| `a { position-area: bottom right }`                               | `a { position-area: block-end inline-end }`                                  | Chrome, Firefox and Safari | missed | missed    |
| `a { position-area: span-left }`                                  | `a { position-area: span-inline-start }`                                     | Chrome, Firefox and Safari | missed | missed    |
| `a { position-try-fallbacks: flip-x }`                            | `a { position-try-fallbacks: flip-inline }`                                  | Chrome, Firefox and Safari | missed | missed    |
| `a { position-try-fallbacks: flip-y }`                            | `a { position-try-fallbacks: flip-block }`                                   | Chrome, Firefox and Safari | missed | missed    |
| `a { position-try-fallbacks: bottom }`                            | `a { position-try-fallbacks: block-end }`                                    | Chrome, Firefox and Safari | missed | missed    |
| `a { position-try-order: most-width }`                            | `a { position-try-order: most-inline-size }`                                 | Chrome, Firefox and Safari | missed | missed    |
| `a { position-try-order: most-height }`                           | `a { position-try-order: most-block-size }`                                  | Chrome, Firefox and Safari | missed | missed    |
| `a { inset-inline-start: anchor(right) }`                         | `a { inset-inline-start: anchor(end) }`                                      | Chrome, Firefox and Safari | missed | missed    |
| `a { inset-block-start: anchor(bottom) }`                         | `a { inset-block-start: anchor(end) }`                                       | Chrome, Firefox and Safari | missed | missed    |
| `a { inline-size: anchor-size(width) }`                           | `a { inline-size: anchor-size(inline) }`                                     | Chrome, Firefox and Safari | missed | missed    |
| `a { block-size: anchor-size(--a height) }`                       | `a { block-size: anchor-size(--a block) }`                                   | Chrome, Firefox and Safari | missed | missed    |
| `a { scroll-snap-type: x mandatory }`                             | `a { scroll-snap-type: inline mandatory }`                                   | Chrome, Firefox and Safari | missed | missed    |
| `a { scroll-snap-type: y proximity }`                             | `a { scroll-snap-type: block proximity }`                                    | Chrome, Firefox and Safari | missed | missed    |
| `a { scroll-timeline-axis: x }`                                   | `a { scroll-timeline-axis: inline }`                                         | Chrome, Firefox and Safari | missed | missed    |
| `a { scroll-timeline-axis: y }`                                   | `a { scroll-timeline-axis: block }`                                          | Chrome, Firefox and Safari | missed | missed    |
| `a { scroll-timeline: --page y }`                                 | `a { scroll-timeline: --page block }`                                        | Chrome, Firefox and Safari | missed | missed    |
| `a { view-timeline-axis: x }`                                     | `a { view-timeline-axis: inline }`                                           | Chrome, Firefox and Safari | missed | missed    |
| `a { view-timeline: --card x }`                                   | `a { view-timeline: --card inline }`                                         | Chrome, Firefox and Safari | missed | missed    |
| `a { animation-timeline: scroll(x) }`                             | `a { animation-timeline: scroll(inline) }`                                   | Chrome, Firefox and Safari | missed | missed    |
| `a { animation-timeline: scroll(root y) }`                        | `a { animation-timeline: scroll(root block) }`                               | Chrome, Firefox and Safari | missed | missed    |
| `a { animation-timeline: view(x 10%) }`                           | `a { animation-timeline: view(inline 10%) }`                                 | Chrome, Firefox and Safari | missed | missed    |
| `@container (min-width: 20rem) { a { color: red } }`              | `@container (min-inline-size: 20rem) { a { color: red } }`                   | Chrome, Firefox and Safari | missed | missed    |
| `@container (max-height: 20rem) { a { color: red } }`             | `@container (max-block-size: 20rem) { a { color: red } }`                    | Chrome, Firefox and Safari | missed | missed    |
| `@container (width > 20rem) { a { color: red } }`                 | `@container (inline-size > 20rem) { a { color: red } }`                      | Chrome, Firefox and Safari | missed | missed    |
| `@container card (20rem < width < 40rem) { a { color: red } }`    | `@container card (20rem < inline-size < 40rem) { a { color: red } }`         | Chrome, Firefox and Safari | missed | missed    |
| `@container (inline-size > 50vw) { a { color: red } }`            | `@container (inline-size > 50vi) { a { color: red } }`                       | Chrome, Firefox and Safari | missed | missed    |
| `@media (width > 50vw) { a { color: red } }`                      | `@media (width > 50vi) { a { color: red } }`                                 | Chrome, Firefox and Safari | missed | missed    |
| `@container scroll-state(stuck: top) { a { color: red } }`        | `@container scroll-state(stuck: block-start) { a { color: red } }`           | Some browsers              | missed | missed    |
| `@container scroll-state(snapped: x) { a { color: red } }`        | `@container scroll-state(snapped: inline) { a { color: red } }`              | Some browsers              | missed | missed    |
| `@container scroll-state(scrollable: right) { a { color: red } }` | `@container scroll-state(scrollable: inline-end) { a { color: red } }`       | Some browsers              | missed | missed    |

## Correctness

CSS where a rule can go wrong. A case is correct when the number of problems and the fixed code are both as expected. Stylelint's own rules run on the same cases, except the ones about this plugin's options.

| Cases                                 | Plugin correct | Stylelint correct |
| :------------------------------------ | :------------- | :---------------- |
| At-rules and nesting                  | 6 / 7          | 7 / 7             |
| Custom properties                     | 4 / 5          | 5 / 5             |
| Letter case                           | 1 / 5          | 5 / 5             |
| No valid equivalent                   | 4 / 7          | 7 / 7             |
| Numbers                               | 2 / 3          | 3 / 3             |
| Options                               | 2 / 4          |                   |
| Preprocessors                         | 6 / 7          | 6 / 7             |
| Several problems                      | 3 / 3          | 3 / 3             |
| Strings, URLs and comments            | 1 / 6          | 6 / 6             |
| **Total**                             | 29 / 47        | 42 / 43           |
| Problems that point at the exact text | 0 / 22         | 21 / 21           |

### Cases that fail

| Code                                              | Result                  | Fixed to                                          | Why                                                                     |
| :------------------------------------------------ | :---------------------- | :------------------------------------------------ | :---------------------------------------------------------------------- |
| `@page { margin-left: 1cm }`                      | false alarm             | `@page { margin-inline-start: 1cm }`              | A page box has physical margins                                         |
| `a { text-align: var(--side, left) }`             | missed                  |                                                   | A fallback is used as the value                                         |
| `a { WIDTH: 1px }`                                | wrong fix               |                                                   | Property names ignore case                                              |
| `a { FLOAT: left }`                               | missed                  |                                                   | Property names ignore case                                              |
| `a { font-size: 10VH }`                           | missed                  |                                                   | Units ignore case                                                       |
| `a { font-size: 10Vw }`                           | missed                  |                                                   | Units ignore case                                                       |
| `caption { caption-side: top }`                   | false alarm             | `caption { caption-side: block-start }`           | `top` already follows the writing mode, and `block-start` is not valid  |
| `caption { caption-side: bottom }`                | false alarm             | `caption { caption-side: block-end }`             | `bottom` already follows the writing mode, and `block-end` is not valid |
| `a { -webkit-border-top-left-radius: 1px }`       | false alarm             | `a { -webkit-border-start-start-radius: 1px }`    | The prefixed property has no logical form                               |
| `a { font-size: 1e2vw }`                          | missed                  |                                                   | A number may have an exponent                                           |
| `a { width: 10px }`                               | false alarm             | `a { inline-size: 10px }`                         | Stylelint’s list options take a single value too                        |
| `a { margin-left: 10px }`                         | crash or invalid option |                                                   | Stylelint’s list options take regular expressions                       |
| `a { margin: { left: 1px; } }`                    | false alarm             | `a { margin: { inset-inline-start: 1px; } }`      | A Sass nested property, `margin-left`, not `left`                       |
| `a { background: url(hero-10vw.png) }`            | false alarm             | `a { background: url(hero-10vi.png) }`            | A file name                                                             |
| `a { background: url("50vh.png") }`               | false alarm             | `a { background: url("50vb.png") }`               | A file name                                                             |
| `a::before { content: "10vw" }`                   | false alarm             | `a::before { content: "10vi" }`                   | Text people read                                                        |
| `a { font-family: "10vh Sans", serif }`           | false alarm             | `a { font-family: "10vb Sans", serif }`           | The name of a font                                                      |
| `a { background: url(hero-10vw.png) 0 0 / 10vw }` | wrong count             | `a { background: url(hero-10vi.png) 0 0 / 10vi }` | A file name beside a real unit                                          |

## Real-world CSS

Problems reported with every rule turned on, on published stylesheets kept in `scripts/baseline/fixtures/`. The SCSS column adds up all 92 of Bootstrap's source files.

| Rule                                     | Bootstrap 5.3.9 | Bootstrap 5.3.9 SCSS | Open Props 1.7.23 | Pico 2.1.1 | modern-normalize 3.0.1 |
| ---------------------------------------- | --------------: | -------------------: | ----------------: | ---------: | ---------------------: |
| `logical-css/require-logical-keywords`   |              39 |                   14 |                 0 |         11 |                      0 |
| `logical-css/require-logical-properties` |            1742 |                  498 |                 0 |        204 |                      3 |
| `logical-css/require-logical-units`      |              31 |                   10 |                20 |          3 |                      0 |
| **Total**                                |            1812 |                  522 |                20 |        218 |                      3 |

Stylelint's own rules, for reference:

| Rule                            | Bootstrap 5.3.9 | Bootstrap 5.3.9 SCSS | Open Props 1.7.23 | Pico 2.1.1 | modern-normalize 3.0.1 |
| ------------------------------- | --------------: | -------------------: | ----------------: | ---------: | ---------------------: |
| `property-layout-mappings`      |            1817 |                  564 |                 0 |        229 |                      3 |
| `unit-layout-mappings`          |              31 |                    5 |                20 |          3 |                      0 |
| `value-keyword-layout-mappings` |              37 |                   12 |                 0 |         11 |                      0 |
| **Total**                       |            1885 |                  581 |                20 |        243 |                      3 |

No file crashed a rule or failed to parse.

## Performance

The median time of each rule over 5 runs, linting all 96 real-world files, measured with Stylelint's `TIMING`. Times depend on the machine, so compare versions recorded on the same machine in one session.

| Rule                                     | Median (ms) |
| ---------------------------------------- | ----------: |
| `logical-css/require-logical-properties` |        14.7 |
| `logical-css/require-logical-keywords`   |         3.4 |
| `logical-css/require-logical-units`      |         3.0 |
| **Total**                                |    **21.0** |

Stylelint's own rules, for reference:

| Rule                            | Median (ms) |
| ------------------------------- | ----------: |
| `property-layout-mappings`      |        16.3 |
| `unit-layout-mappings`          |         3.3 |
| `value-keyword-layout-mappings` |         2.5 |
| **Total**                       |    **22.2** |
