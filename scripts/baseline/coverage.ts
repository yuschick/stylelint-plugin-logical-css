/**
 * Records how much of logical CSS a version covers: which physical features
 * from the specifications it reports, and whether its fix writes the right
 * equivalent. Stylelint's own rules run on the same cases.
 */

import type { CoverageCase, Support } from './coverage-cases.ts';
import { coverageCases } from './coverage-cases.ts';
import type { LintOutcome, Reporter } from './lint-case.ts';
import { getReporterConfig, isSameCode, lintCase } from './lint-case.ts';
import type { Subject } from './subject.ts';

type CoverageStatus = 'crashed' | 'fixed' | 'missed' | 'reported';

interface CoverageResult extends CoverageCase {
  plugin: CoverageStatus;
  stylelint: CoverageStatus;
}

const SUPPORT_LABELS: Record<Support, string> = {
  all: 'Chrome, Firefox and Safari',
  none: 'No browser yet',
  some: 'Some browsers',
};

function getStatus(outcome: LintOutcome, fixed: string): CoverageStatus {
  if (outcome.error !== undefined) {
    return 'crashed';
  }

  if (outcome.count === 0) {
    return 'missed';
  }

  return isSameCode(outcome.fixed, fixed) ? 'fixed' : 'reported';
}

export async function measureCoverage(subject: Subject): Promise<CoverageResult[]> {
  async function getCaseStatus(coverageCase: CoverageCase, reporter: Reporter) {
    const outcome = await lintCase({
      code: coverageCase.physical,
      config: getReporterConfig(subject, reporter),
      subject,
    });

    return getStatus(outcome, coverageCase.fixed);
  }

  const results: CoverageResult[] = [];

  for (const coverageCase of coverageCases) {
    results.push({
      ...coverageCase,
      plugin: await getCaseStatus(coverageCase, 'plugin'),
      stylelint: await getCaseStatus(coverageCase, 'stylelint'),
    });
  }

  return results;
}

function toRow(label: string, results: CoverageResult[]): string {
  function getCell(reporter: Reporter): string {
    const reported = results.filter((result) =>
      ['fixed', 'reported'].includes(result[reporter]),
    ).length;
    const fixed = results.filter((result) => result[reporter] === 'fixed').length;

    return `${reported} / ${results.length} | ${fixed} / ${results.length}`;
  }

  return `| ${label} | ${getCell('plugin')} | ${getCell('stylelint')} |`;
}

export function toCoverageSection(results: CoverageResult[]): string {
  const categories = [...new Set(results.map((result) => result.category))];
  const header = `| Plugin reports | Plugin fixes | Stylelint reports | Stylelint fixes |
| :-- | :-- | :-- | :-- | :-- |`;
  const missed = results.filter((result) => result.plugin !== 'fixed');

  return `## Coverage

Every physical feature in the specifications that has a logical equivalent, and whether it is reported and fixed. "Stylelint" is its own \`property-layout-mappings\`, \`unit-layout-mappings\` and \`value-keyword-layout-mappings\` rules, set to \`flow-relative\`, on the same cases.

| Feature ${header}
${categories
  .map((category) =>
    toRow(
      category,
      results.filter((result) => result.category === category),
    ),
  )
  .join('\n')}
${toRow('**Total**', results)}

| Browsers with the logical form ${header}
${Object.entries(SUPPORT_LABELS)
  .sort(([first], [second]) => first.localeCompare(second))
  .map(([support, label]) =>
    toRow(
      label,
      results.filter((result) => result.support === support),
    ),
  )
  .join('\n')}

### Not covered

| Physical | Logical | Browsers | Plugin | Stylelint |
| :-- | :-- | :-- | :-- | :-- |
${missed
  .map(
    ({ fixed, physical, plugin, stylelint, support }) =>
      `| \`${physical}\` | \`${fixed}\` | ${SUPPORT_LABELS[support]} | ${plugin} | ${stylelint} |`,
  )
  .join('\n')}
`;
}
