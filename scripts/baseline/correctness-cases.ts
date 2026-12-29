/**
 * CSS where a rule can go wrong: code it must leave alone, problems that are
 * easy to miss, and fixes that could break a stylesheet. Expected fixes are
 * for horizontal, left-to-right text.
 */

import type { Syntax } from './subject.ts';

export interface RuleOptions {
  /** Without its namespace */
  rule: string;
  secondary: Record<string, unknown>;
}

export interface CorrectnessCase {
  category: string;
  code: string;
  fixed: string;
  /** One rule and its options, alone. Only the plugin runs these cases. */
  options?: RuleOptions;
  /** The text each problem should point at, in order. None when it must pass. */
  ranges: string[];
  reason: string;
  syntax: Syntax;
}

interface CaseInput {
  code: string;
  fixed?: string;
  options?: RuleOptions;
  ranges?: string[];
  reason: string;
  syntax?: Syntax;
}

const cases: Record<string, CaseInput[]> = {
  'At-rules and nesting': [
    {
      code: '@page { margin-left: 1cm }',
      reason: 'A page box has physical margins',
    },
    {
      code: '@media (min-width: 20rem) { a { color: red } }',
      reason: 'Media queries have no logical size features',
    },
    {
      code: '@container style(--width: 20rem) { a { color: red } }',
      reason: '`--width` is a custom property',
    },
    {
      code: '@keyframes slide { from { left: 0 } }',
      fixed: '@keyframes slide { from { inset-inline-start: 0 } }',
      ranges: ['left'],
      reason: 'Keyframes hold ordinary declarations',
    },
    {
      code: '@position-try --below { top: 0 }',
      fixed: '@position-try --below { inset-block-start: 0 }',
      ranges: ['top'],
      reason: 'A position option holds ordinary declarations',
    },
    {
      code: 'a { & b { float: left } }',
      fixed: 'a { & b { float: inline-start } }',
      ranges: ['left'],
      reason: 'Nested rules hold ordinary declarations',
    },
    {
      code: 'a { @media (width > 20rem) { height: 1px } }',
      fixed: 'a { @media (width > 20rem) { block-size: 1px } }',
      ranges: ['height'],
      reason: 'A nested condition holds ordinary declarations',
    },
  ],
  'Custom properties': [
    { code: 'a { --width: 1px }', reason: 'The name belongs to the author' },
    { code: 'a { --side: left }', reason: 'Where the value is used is not known' },
    { code: 'a { text-align: var(--left) }', reason: 'The name belongs to the author' },
    {
      code: 'a { text-align: var(--side, left) }',
      fixed: 'a { text-align: var(--side, start) }',
      ranges: ['left'],
      reason: 'A fallback is used as the value',
    },
    {
      code: 'a { --size: 10vw }',
      fixed: 'a { --size: 10vi }',
      ranges: ['vw'],
      reason: 'A unit means the same wherever it is used',
    },
  ],
  'Letter case': [
    {
      code: 'a { WIDTH: 1px }',
      fixed: 'a { inline-size: 1px }',
      ranges: ['WIDTH'],
      reason: 'Property names ignore case',
    },
    {
      code: 'a { FLOAT: left }',
      fixed: 'a { FLOAT: inline-start }',
      ranges: ['left'],
      reason: 'Property names ignore case',
    },
    {
      code: 'a { float: LEFT }',
      fixed: 'a { float: inline-start }',
      ranges: ['LEFT'],
      reason: 'Keywords ignore case',
    },
    {
      code: 'a { font-size: 10VH }',
      fixed: 'a { font-size: 10vb }',
      ranges: ['VH'],
      reason: 'Units ignore case',
    },
    {
      code: 'a { font-size: 10Vw }',
      fixed: 'a { font-size: 10vi }',
      ranges: ['Vw'],
      reason: 'Units ignore case',
    },
  ],
  'No valid equivalent': [
    {
      code: 'caption { caption-side: top }',
      reason: '`top` already follows the writing mode, and `block-start` is not valid',
    },
    {
      code: 'caption { caption-side: bottom }',
      reason: '`bottom` already follows the writing mode, and `block-end` is not valid',
    },
    {
      code: 'a { -webkit-border-top-left-radius: 1px }',
      reason: 'The prefixed property has no logical form',
    },
    {
      code: 'a { transform-origin: left top }',
      reason: 'The property takes no logical keywords',
    },
    {
      code: 'a { touch-action: pan-x }',
      reason: 'The property takes no logical keywords',
    },
    {
      code: 'a { text-underline-position: left }',
      reason: 'The property takes no logical keywords',
    },
    {
      code: 'a { background: linear-gradient(to left, red, blue) }',
      reason: 'Gradients take no logical keywords',
    },
  ],
  Numbers: [
    {
      code: 'a { font-size: .5vw }',
      fixed: 'a { font-size: .5vi }',
      ranges: ['vw'],
      reason: 'A number may start with a dot',
    },
    {
      code: 'a { margin-block: -12.75vh }',
      fixed: 'a { margin-block: -12.75vb }',
      ranges: ['vh'],
      reason: 'A number may be negative and have decimals',
    },
    {
      code: 'a { font-size: 1e2vw }',
      fixed: 'a { font-size: 1e2vi }',
      ranges: ['vw'],
      reason: 'A number may have an exponent',
    },
  ],
  Options: [
    {
      code: 'a { width: 1px }',
      options: { rule: 'require-logical-properties', secondary: { disableFix: true } },
      ranges: ['width'],
      reason: 'Stylelint’s `disableFix` reports without fixing',
    },
    {
      code: 'a { width: 10px }',
      options: { rule: 'require-logical-properties', secondary: { ignore: ['width'] } },
      reason: 'The property is ignored',
    },
    {
      code: 'a { width: 10px }',
      options: { rule: 'require-logical-properties', secondary: { ignore: 'width' } },
      reason: 'Stylelint’s list options take a single value too',
    },
    {
      code: 'a { margin-left: 10px }',
      options: {
        rule: 'require-logical-properties',
        secondary: { ignore: ['/^margin-/'] },
      },
      reason: 'Stylelint’s list options take regular expressions',
    },
  ],
  Preprocessors: [
    { code: 'a { float: $left; }', reason: 'A Sass variable', syntax: 'scss' },
    { code: 'a { #{$side}-left: 1px; }', reason: 'Sass interpolation', syntax: 'scss' },
    {
      code: 'a { margin: { left: 1px; } }',
      reason: 'A Sass nested property, `margin-left`, not `left`',
      syntax: 'scss',
    },
    {
      code: 'a { width: $size; }',
      fixed: 'a { inline-size: $size; }',
      ranges: ['width'],
      reason: 'The property is known even when its value is not',
      syntax: 'scss',
    },
    {
      code: 'a { font-size: 10vw; // left\n}',
      fixed: 'a { font-size: 10vi; // left\n}',
      ranges: ['vw'],
      reason: 'A Sass comment is kept',
      syntax: 'scss',
    },
    { code: 'a { float: @left; }', reason: 'A Less variable', syntax: 'less' },
    {
      code: 'a { width: @size; }',
      fixed: 'a { inline-size: @size; }',
      ranges: ['width'],
      reason: 'The property is known even when its value is not',
      syntax: 'less',
    },
  ],
  'Several problems': [
    {
      code: 'a { font-size: calc(10vw + 5vw) }',
      fixed: 'a { font-size: calc(10vi + 5vi) }',
      ranges: ['vw', 'vw'],
      reason: 'The same unit twice',
    },
    {
      code: 'a { font-size: clamp(1vh, 2vw, 3vmax) }',
      fixed: 'a { font-size: clamp(1vb, 2vi, 3vmax) }',
      ranges: ['vh', 'vw'],
      reason: 'Two units, beside one with no direction',
    },
    {
      code: 'a { width: 10vw !important }',
      fixed: 'a { inline-size: 10vi !important }',
      ranges: ['width', 'vw'],
      reason: 'A property and its unit',
    },
  ],
  'Strings, URLs and comments': [
    { code: 'a { background: url(hero-10vw.png) }', reason: 'A file name' },
    { code: 'a { background: url("50vh.png") }', reason: 'A file name' },
    { code: 'a::before { content: "10vw" }', reason: 'Text people read' },
    { code: 'a { font-family: "10vh Sans", serif }', reason: 'The name of a font' },
    { code: 'a { color: red /* 10vw */ }', reason: 'A comment' },
    {
      code: 'a { background: url(hero-10vw.png) 0 0 / 10vw }',
      fixed: 'a { background: url(hero-10vw.png) 0 0 / 10vi }',
      ranges: ['vw'],
      reason: 'A file name beside a real unit',
    },
  ],
};

export const correctnessCases: CorrectnessCase[] = Object.entries(cases).flatMap(
  ([category, inputs]) =>
    inputs.map((input) => ({
      ...input,
      category,
      fixed: input.fixed ?? input.code,
      ranges: input.ranges ?? [],
      syntax: input.syntax ?? 'css',
    })),
);
