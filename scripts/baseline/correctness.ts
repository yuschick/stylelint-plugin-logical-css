/**
 * Records how a version handles CSS where rules go wrong: false alarms, missed
 * problems, broken fixes, and problems that point at the wrong text.
 * Stylelint's own rules run on the same cases.
 */

import type { CorrectnessCase } from './correctness-cases.ts';
import { correctnessCases } from './correctness-cases.ts';
import type { Reporter } from './lint-case.ts';
import { BUILT_IN_CONFIG, getPluginConfig, isSameCode, lintCase } from './lint-case.ts';
import type { Subject } from './subject.ts';

type CorrectnessStatus =
  | 'correct'
  | 'crash or invalid option'
  | 'false alarm'
  | 'missed'
  | 'wrong count'
  | 'wrong fix';

interface ReporterResult {
  error?: string;
  fixed: string;
  hasExactRanges: boolean;
  ranges: string[];
  status: CorrectnessStatus;
}

type CorrectnessResult = CorrectnessCase & Partial<Record<Reporter, ReporterResult>>;

async function measureCase(
  subject: Subject,
  correctnessCase: CorrectnessCase,
  reporter: Reporter,
): Promise<ReporterResult> {
  const { code, fixed, options, ranges, syntax } = correctnessCase;
  const outcome = await lintCase({
    code,
    config: reporter === 'plugin' ? getPluginConfig(subject, options) : BUILT_IN_CONFIG,
    subject,
    syntax,
  });

  function getStatus(): CorrectnessStatus {
    if (outcome.error !== undefined) {
      return 'crash or invalid option';
    }

    if (outcome.count !== ranges.length) {
      if (ranges.length === 0) {
        return 'false alarm';
      }

      return outcome.count === 0 ? 'missed' : 'wrong count';
    }

    return isSameCode(outcome.fixed, fixed) ? 'correct' : 'wrong fix';
  }

  return {
    error: outcome.error,
    fixed: outcome.fixed,
    hasExactRanges:
      ranges.length > 0 && JSON.stringify(outcome.ranges) === JSON.stringify(ranges),
    ranges: outcome.ranges,
    status: getStatus(),
  };
}

export async function measureCorrectness(subject: Subject): Promise<CorrectnessResult[]> {
  const results: CorrectnessResult[] = [];

  for (const correctnessCase of correctnessCases) {
    results.push({
      ...correctnessCase,
      plugin: await measureCase(subject, correctnessCase, 'plugin'),
      // The options are the plugin's own
      stylelint: correctnessCase.options
        ? undefined
        : await measureCase(subject, correctnessCase, 'stylelint'),
    });
  }

  return results;
}

function toCount(
  results: CorrectnessResult[],
  reporter: Reporter,
  isIncluded: (result: ReporterResult) => boolean,
): string {
  const applicable = results.flatMap((result) => result[reporter] ?? []);

  return applicable.length === 0
    ? ''
    : `${applicable.filter(isIncluded).length} / ${applicable.length}`;
}

// A new line would end the table row
function toCode(code: string): string {
  return `\`${code.replaceAll('\n', ' ')}\``;
}

export function toCorrectnessSection(results: CorrectnessResult[]): string {
  function isCorrect(result: ReporterResult): boolean {
    return result.status === 'correct';
  }

  const categories = [...new Set(results.map((result) => result.category))];
  const rows = [
    ...categories.map((category) => ({
      label: category,
      rows: results.filter((result) => result.category === category),
    })),
    { label: '**Total**', rows: results },
  ].map(
    ({ label, rows: group }) =>
      `| ${label} | ${toCount(group, 'plugin', isCorrect)} | ${toCount(group, 'stylelint', isCorrect)} |`,
  );
  const withProblems = results.filter(({ ranges }) => ranges.length > 0);
  const failures = results.filter(({ plugin }) => plugin && !isCorrect(plugin));

  return `## Correctness

CSS where a rule can go wrong. A case is correct when the number of problems and the fixed code are both as expected. Stylelint's own rules run on the same cases, except the ones about this plugin's options.

| Cases | Plugin correct | Stylelint correct |
| :-- | :-- | :-- |
${rows.join('\n')}
| Problems that point at the exact text | ${toCount(withProblems, 'plugin', (result) => result.hasExactRanges)} | ${toCount(withProblems, 'stylelint', (result) => result.hasExactRanges)} |

### Cases that fail

| Code | Result | Fixed to | Why |
| :-- | :-- | :-- | :-- |
${failures
  .map(
    ({ code, plugin, reason }) =>
      `| ${toCode(code)} | ${plugin?.status ?? ''} | ${plugin && !isSameCode(plugin.fixed, code) ? toCode(plugin.fixed) : ''} | ${reason} |`,
  )
  .join('\n')}
`;
}
