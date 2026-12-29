/**
 * Every physical feature in the CSS specifications that has a logical
 * equivalent, with what a fix should write for horizontal, left-to-right text.
 * The features come from `@webref/css` 8.8.4, where the properties are the ones
 * that share a logical property group, and the support from
 * `@mdn/browser-compat-data` 8.1.14.
 */

/** Browsers with the logical form: Chrome, Firefox and Safari, only some, or none */
export type Support = 'all' | 'none' | 'some';

export interface CoverageCase {
  category: string;
  fixed: string;
  physical: string;
  support: Support;
}

type Pair = [physical: string, logical: string];

const SIDES: Pair[] = [
  ['top', 'block-start'],
  ['right', 'inline-end'],
  ['bottom', 'block-end'],
  ['left', 'inline-start'],
];

const CORNERS: Pair[] = [
  ['top-left', 'start-start'],
  ['top-right', 'start-end'],
  ['bottom-right', 'end-end'],
  ['bottom-left', 'end-start'],
];

/** Properties with one longhand per side, corner or axis */
const PROPERTIES: Record<Support, Pair[]> = {
  all: [
    ...['', '-color', '-style', '-width'].flatMap((suffix) =>
      SIDES.map(
        ([side, logical]): Pair => [
          `border-${side}${suffix}`,
          `border-${logical}${suffix}`,
        ],
      ),
    ),
    ...CORNERS.map(
      ([corner, logical]): Pair => [
        `border-${corner}-radius`,
        `border-${logical}-radius`,
      ],
    ),
    ...SIDES.map(([side, logical]): Pair => [side, `inset-${logical}`]),
    ...['margin', 'padding', 'scroll-margin', 'scroll-padding'].flatMap((property) =>
      SIDES.map(
        ([side, logical]): Pair => [`${property}-${side}`, `${property}-${logical}`],
      ),
    ),
    ...['', 'min-', 'max-'].flatMap((prefix): Pair[] => [
      [`${prefix}width`, `${prefix}inline-size`],
      [`${prefix}height`, `${prefix}block-size`],
    ]),
    ['contain-intrinsic-width', 'contain-intrinsic-inline-size'],
    ['contain-intrinsic-height', 'contain-intrinsic-block-size'],
    ...['overflow', 'overscroll-behavior'].flatMap((property): Pair[] => [
      [`${property}-x`, `${property}-inline`],
      [`${property}-y`, `${property}-block`],
    ]),
  ],
  none: [
    ...['background-position', 'background-repeat'].flatMap((property): Pair[] => [
      [`${property}-x`, `${property}-inline`],
      [`${property}-y`, `${property}-block`],
    ]),
    ...SIDES.flatMap(([side, logical]): Pair[] => [
      [`border-${side}-clip`, `border-${logical}-clip`],
      [`border-${side}-radius`, `border-${logical}-radius`],
      [`overflow-clip-margin-${side}`, `overflow-clip-margin-${logical}`],
    ]),
  ],
  some: [
    ...CORNERS.map(
      ([corner, logical]): Pair => [`corner-${corner}-shape`, `corner-${logical}-shape`],
    ),
    ...SIDES.map(
      ([side, logical]): Pair => [`corner-${side}-shape`, `corner-${logical}-shape`],
    ),
  ],
};

/** Shorthands whose several values are in a physical order */
const SHORTHANDS: Pair[] = [
  ...['margin', 'padding', 'scroll-margin', 'scroll-padding', 'inset'].map(
    (property): Pair => [
      `${property}: 1px 2px 3px 4px`,
      `${property}-block: 1px 3px; ${property}-inline: 4px 2px`,
    ],
  ),
  ...[
    ['color', 'red', 'blue'],
    ['style', 'solid', 'dotted'],
    ['width', '1px', '2px'],
  ].map(
    ([part, block, inline]): Pair => [
      `border-${part}: ${block} ${inline}`,
      `border-block-${part}: ${block}; border-inline-${part}: ${inline}`,
    ],
  ),
  ['overflow: hidden auto', 'overflow-block: auto; overflow-inline: hidden'],
  [
    'overscroll-behavior: none contain',
    'overscroll-behavior-block: contain; overscroll-behavior-inline: none',
  ],
];

/** Property names used as values */
const PROPERTY_NAMES: Pair[] = [
  ['transition: width 1s', 'transition: inline-size 1s'],
  [
    'transition: margin-left 1s ease, opacity 2s',
    'transition: margin-inline-start 1s ease, opacity 2s',
  ],
  [
    'transition-property: height, border-top-color',
    'transition-property: block-size, border-block-start-color',
  ],
  ['will-change: top', 'will-change: inset-block-start'],
];

const KEYWORDS: Record<Support, Pair[]> = {
  all: [
    ['float: left', 'float: inline-start'],
    ['float: right', 'float: inline-end'],
    ['clear: left', 'clear: inline-start'],
    ['clear: right', 'clear: inline-end'],
    ['resize: horizontal', 'resize: inline'],
    ['resize: vertical', 'resize: block'],
    ['text-align: left', 'text-align: start'],
    ['text-align: right', 'text-align: end'],
    ['text-align-last: left', 'text-align-last: start'],
    ['text-align-last: right', 'text-align-last: end'],
  ],
  none: [
    ['background-position: left top', 'background-position: inline-start block-start'],
    ['mask-position: right bottom', 'mask-position: inline-end block-end'],
    ['object-position: left top', 'object-position: inline-start block-start'],
    ['offset-anchor: left top', 'offset-anchor: inline-start block-start'],
    ['offset-position: right bottom', 'offset-position: inline-end block-end'],
    ['background-repeat: repeat-x', 'background-repeat: repeat-inline'],
    ['background-repeat: repeat-y', 'background-repeat: repeat-block'],
  ],
  some: [],
};

/** Scrolling, scroll-driven animations and anchor positioning */
const MODERN_VALUES: Record<string, Pair[]> = {
  'Anchor positioning': [
    ['position-area: top', 'position-area: block-start'],
    ['position-area: bottom right', 'position-area: block-end inline-end'],
    ['position-area: span-left', 'position-area: span-inline-start'],
    ['position-try-fallbacks: flip-x', 'position-try-fallbacks: flip-inline'],
    ['position-try-fallbacks: flip-y', 'position-try-fallbacks: flip-block'],
    ['position-try-fallbacks: bottom', 'position-try-fallbacks: block-end'],
    ['position-try-order: most-width', 'position-try-order: most-inline-size'],
    ['position-try-order: most-height', 'position-try-order: most-block-size'],
    ['inset-inline-start: anchor(right)', 'inset-inline-start: anchor(end)'],
    ['inset-block-start: anchor(bottom)', 'inset-block-start: anchor(end)'],
    ['inline-size: anchor-size(width)', 'inline-size: anchor-size(inline)'],
    ['block-size: anchor-size(--a height)', 'block-size: anchor-size(--a block)'],
  ],
  'Scroll snap and timelines': [
    ['scroll-snap-type: x mandatory', 'scroll-snap-type: inline mandatory'],
    ['scroll-snap-type: y proximity', 'scroll-snap-type: block proximity'],
    ['scroll-timeline-axis: x', 'scroll-timeline-axis: inline'],
    ['scroll-timeline-axis: y', 'scroll-timeline-axis: block'],
    ['scroll-timeline: --page y', 'scroll-timeline: --page block'],
    ['view-timeline-axis: x', 'view-timeline-axis: inline'],
    ['view-timeline: --card x', 'view-timeline: --card inline'],
    ['animation-timeline: scroll(x)', 'animation-timeline: scroll(inline)'],
    ['animation-timeline: scroll(root y)', 'animation-timeline: scroll(root block)'],
    ['animation-timeline: view(x 10%)', 'animation-timeline: view(inline 10%)'],
  ],
};

const UNITS: Pair[] = ['', 'd', 'l', 's', 'cq'].flatMap((prefix): Pair[] => {
  const base = prefix === 'cq' ? prefix : `${prefix}v`;

  return [
    [`${base}w`, `${base}i`],
    [`${base}h`, `${base}b`],
  ];
});

/** The conditions of at-rules. Media queries have no logical features, only units. */
const CONDITIONS: Record<Support, Pair[]> = {
  all: [
    ['@container (min-width: 20rem)', '@container (min-inline-size: 20rem)'],
    ['@container (max-height: 20rem)', '@container (max-block-size: 20rem)'],
    ['@container (width > 20rem)', '@container (inline-size > 20rem)'],
    [
      '@container card (20rem < width < 40rem)',
      '@container card (20rem < inline-size < 40rem)',
    ],
    ['@container (inline-size > 50vw)', '@container (inline-size > 50vi)'],
    ['@media (width > 50vw)', '@media (width > 50vi)'],
  ],
  none: [],
  some: [
    [
      '@container scroll-state(stuck: top)',
      '@container scroll-state(stuck: block-start)',
    ],
    ['@container scroll-state(snapped: x)', '@container scroll-state(snapped: inline)'],
    [
      '@container scroll-state(scrollable: right)',
      '@container scroll-state(scrollable: inline-end)',
    ],
  ],
};

const SUPPORT_LEVELS: Support[] = ['all', 'some', 'none'];

function toDeclarationCases(
  category: string,
  support: Support,
  pairs: Pair[],
): CoverageCase[] {
  return pairs.map(([physical, logical]) => ({
    category,
    fixed: `a { ${logical} }`,
    physical: `a { ${physical} }`,
    support,
  }));
}

export const coverageCases: CoverageCase[] = [
  ...SUPPORT_LEVELS.flatMap((support) =>
    toDeclarationCases(
      'Properties',
      support,
      // `inherit` is valid for every property
      PROPERTIES[support].map(([physical, logical]) => [
        `${physical}: inherit`,
        `${logical}: inherit`,
      ]),
    ),
  ),
  ...toDeclarationCases('Property names in values', 'all', PROPERTY_NAMES),
  ...toDeclarationCases('Shorthands in physical order', 'all', SHORTHANDS),
  ...SUPPORT_LEVELS.flatMap((support) =>
    toDeclarationCases('Keywords', support, KEYWORDS[support]),
  ),
  ...toDeclarationCases(
    'Units',
    'all',
    UNITS.map(([physical, logical]) => [
      `font-size: 10${physical}`,
      `font-size: 10${logical}`,
    ]),
  ),
  ...Object.entries(MODERN_VALUES).flatMap(([category, pairs]) =>
    toDeclarationCases(category, 'all', pairs),
  ),
  ...SUPPORT_LEVELS.flatMap((support) =>
    CONDITIONS[support].map(([physical, logical]) => ({
      category: 'At-rule conditions',
      fixed: `${logical} { a { color: red } }`,
      physical: `${physical} { a { color: red } }`,
      support,
    })),
  ),
];
