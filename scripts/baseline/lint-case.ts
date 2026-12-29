/**
 * Lints one piece of CSS with the plugin or with Stylelint's own rules, and
 * compares the problems and the fix with what is expected. The coverage and
 * correctness parts share it.
 */

import type { RuleOptions } from './correctness-cases.ts';
import type { LintConfig, Subject, Syntax } from './subject.ts';
import { getFirstLine, NAMESPACE } from './subject.ts';

/** Who reports the problems: this plugin, or Stylelint's built-in rules */
export type Reporter = 'plugin' | 'stylelint';

/**
 * The rules Stylelint has had since 17.10 for the same purpose. The writing
 * direction is the one this plugin's fixes assume.
 */
export const BUILT_IN_CONFIG: LintConfig = {
  languageOptions: {
    directionality: { block: 'top-to-bottom', inline: 'left-to-right' },
  },
  rules: {
    'property-layout-mappings': 'flow-relative',
    'unit-layout-mappings': 'flow-relative',
    'value-keyword-layout-mappings': 'flow-relative',
  },
};

export interface LintOutcome {
  count: number;
  error?: string;
  fixed: string;
  /** The text each problem points at */
  ranges: string[];
}

/** Every rule of the plugin, turned on, or one rule alone with its options */
export function getPluginConfig(subject: Subject, options?: RuleOptions): LintConfig {
  return {
    plugins: subject.plugins,
    rules: options
      ? { [`${NAMESPACE}/${options.rule}`]: [true, options.secondary] }
      : Object.fromEntries(subject.ruleNames.map((ruleName) => [ruleName, true])),
  };
}

export function getReporterConfig(subject: Subject, reporter: Reporter): LintConfig {
  return reporter === 'plugin' ? getPluginConfig(subject) : BUILT_IN_CONFIG;
}

// Spacing and the last semicolon are a matter of style, not of correctness
function normalize(code: string): string {
  return code.replace(/\s+/g, ' ').replace(/; ?}/g, ' }').trim();
}

export function isSameCode(first: string, second: string): boolean {
  return normalize(first) === normalize(second);
}

export async function lintCase({
  code,
  config,
  subject,
  syntax = 'css',
}: {
  code: string;
  config: LintConfig;
  subject: Subject;
  syntax?: Syntax;
}): Promise<LintOutcome> {
  const options = { code, config, customSyntax: subject.syntaxPaths[syntax] };

  try {
    const { results } = await subject.linter.lint(options);
    const result = results[0];
    const warnings = result?.warnings ?? [];
    const invalidOption = result?.invalidOptionWarnings[0]?.text;
    const syntaxError = warnings.find((warning) => warning.rule === 'CssSyntaxError');
    const { code: fixed = code } = await subject.linter.lint({ ...options, fix: true });
    const lines = code.split('\n');

    return {
      count: warnings.length,
      error: invalidOption ?? syntaxError?.text,
      fixed,
      ranges: warnings.map(({ column, endColumn, line }) =>
        (lines[line - 1] ?? '').slice(
          column - 1,
          endColumn === undefined ? undefined : endColumn - 1,
        ),
      ),
    };
  } catch (error) {
    return { count: 0, error: getFirstLine(error), fixed: code, ranges: [] };
  }
}
