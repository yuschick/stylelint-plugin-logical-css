/**
 * Records a version's own test suite: how many tests it has, how much code
 * they cover, and whether they pass on the lowest and latest release of every
 * Stylelint major the version claims to support. The suite runs from the
 * version's Git tag, or from the last commit for `local`, so uncommitted
 * changes are left out.
 */

import { globSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

import type { Subject } from './subject.ts';
import { mapStylelintVersions } from './stylelint-versions.ts';
import {
  findStringField,
  installPackages,
  isRecord,
  makeTempDir,
  readJson,
  removeDir,
  ROOT,
  run,
} from './subject.ts';

/** A rule's test file, such as `src/rules/require-logical-units/rule.test.ts` */
const ruleTestPattern = /src\/rules\/([\w-]+)\//;

const COVERAGE_MEASURES = ['statements', 'branches', 'functions', 'lines'] as const;

interface SuiteRun {
  failed: number;
  /** One example of each kind of error, such as `AssertionError` */
  failureExamples: string[];
  failuresByRule: Record<string, number>;
  passed: number;
  stylelintVersion: string;
  total: number;
}

interface VitestReport {
  numFailedTests: number;
  numPassedTests: number;
  numTotalTests: number;
  testResults: {
    assertionResults: { failureMessages?: string[]; status: string }[];
    message?: string;
    name: string;
    status: string;
  }[];
}

function isVitestReport(value: unknown): value is VitestReport {
  return (
    isRecord(value) &&
    typeof value.numTotalTests === 'number' &&
    Array.isArray(value.testResults)
  );
}

// Vitest comes from `installDir`, above the folder of the suite it runs
async function runSuite(
  installDir: string,
  suiteDir: string,
  extraArgs: string[] = [],
): Promise<VitestReport> {
  const outputFile = join(suiteDir, 'baseline-report.json');

  try {
    await run(
      process.execPath,
      [
        join(installDir, 'node_modules/vitest/vitest.mjs'),
        'run',
        '--reporter=json',
        `--outputFile=${outputFile}`,
        ...extraArgs,
      ],
      suiteDir,
    );
  } catch {
    // Vitest exits with an error when tests fail, which is a result, not a crash
  }

  const report = readJson(outputFile);

  if (!isVitestReport(report)) {
    throw new TypeError('Vitest did not write a report');
  }

  return report;
}

function getGroup(file: string): string {
  return ruleTestPattern.exec(file)?.[1] ?? 'other';
}

function toSuiteRun(report: VitestReport, stylelintVersion: string): SuiteRun {
  const examples = new Map<string, string>();
  const failuresByRule: Record<string, number> = {};

  function addFailure(file: string, message: string) {
    const firstLine = message.split('\n')[0] ?? message;
    const errorName = firstLine.split(':')[0] ?? firstLine;
    const group = getGroup(file);

    examples.set(errorName, examples.get(errorName) ?? firstLine);
    failuresByRule[group] = (failuresByRule[group] ?? 0) + 1;
  }

  for (const file of report.testResults) {
    // A file that can't be loaded fails without running any test
    if (file.status === 'failed' && file.assertionResults.length === 0) {
      addFailure(file.name, file.message ?? 'Unknown');
    }

    for (const result of file.assertionResults) {
      if (result.status === 'failed') {
        addFailure(file.name, result.failureMessages?.[0] ?? 'Unknown');
      }
    }
  }

  return {
    failed: report.numFailedTests,
    failureExamples: [...examples.values()],
    failuresByRule,
    passed: report.numPassedTests,
    stylelintVersion,
    total: report.numTotalTests,
  };
}

// Test utilities import Stylelint themselves, so each version needs its own
// copy of them, or they would find the locked version instead
function getStylelintDependents(installDir: string): string[] {
  const nodeModulesDir = join(installDir, 'node_modules');

  return globSync('{*,@*/*}/package.json', { cwd: nodeModulesDir }).flatMap((file) => {
    const manifest = readJson(join(nodeModulesDir, file));
    const peers = isRecord(manifest) ? manifest.peerDependencies : undefined;

    return isRecord(peers) && 'stylelint' in peers
      ? `${dirname(file)}@${findStringField(manifest, 'version') ?? 'latest'}`
      : [];
  });
}

// The coverage provider must match the version of Vitest the suite uses
async function measureCodeCoverage(
  installDir: string,
  suiteDir: string,
): Promise<Record<string, number>> {
  const vitestVersion = findStringField(
    readJson(join(installDir, 'node_modules/vitest/package.json')),
    'version',
  );

  await installPackages(installDir, [`@vitest/coverage-v8@${vitestVersion ?? 'latest'}`]);
  await runSuite(installDir, suiteDir, [
    '--coverage.enabled',
    '--coverage.provider=v8',
    '--coverage.reporter=json-summary',
    '--coverage.include=src/**/*.ts',
    '--coverage.exclude=**/*.test.ts',
    '--coverage.thresholds.100=false',
  ]);

  const summary = readJson(join(suiteDir, 'coverage/coverage-summary.json'));
  const total = isRecord(summary) ? summary.total : undefined;

  return Object.fromEntries(
    COVERAGE_MEASURES.map((measure) => {
      const value = isRecord(total) ? total[measure] : undefined;

      return [measure, isRecord(value) ? Number(value.pct) : 0];
    }),
  );
}

export async function measureTests(subject: Subject) {
  const tempDir = makeTempDir('tests');
  // One install that every suite shares, because Node looks for packages in the
  // folders above. Each suite's own folder holds only its version of Stylelint.
  const installDir = join(tempDir, 'install');
  const suitesDir = join(installDir, 'suites');
  const archive = join(tempDir, 'source.tar');

  async function extractSource(dir: string) {
    mkdirSync(dir, { recursive: true });
    await run('tar', ['-xf', archive, '-C', dir], ROOT);
  }

  try {
    await run('git', ['archive', '--output', archive, subject.gitRef], ROOT);

    const lockedDir = join(suitesDir, 'locked');

    await Promise.all([extractSource(installDir), extractSource(lockedDir)]);
    await run('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], installDir);

    const commit = await run('git', ['rev-parse', `${subject.gitRef}^{commit}`], ROOT);
    const dependents = getStylelintDependents(installDir);
    const lockedReport = await runSuite(installDir, lockedDir);
    const matrix = await mapStylelintVersions(
      subject.stylelintRange,
      async (stylelintVersion) => {
        const suiteDir = join(suitesDir, stylelintVersion);

        // Before the source, whose `package.json` would install everything again
        mkdirSync(suiteDir, { recursive: true });
        await installPackages(suiteDir, [`stylelint@${stylelintVersion}`, ...dependents]);
        await extractSource(suiteDir);

        return toSuiteRun(await runSuite(installDir, suiteDir), stylelintVersion);
      },
    );
    const lockedVersion = findStringField(
      readJson(join(installDir, 'node_modules/stylelint/package.json')),
      'version',
    );
    const testsByRule: Record<string, number> = {};

    for (const file of lockedReport.testResults) {
      const group = getGroup(file.name);

      testsByRule[group] = (testsByRule[group] ?? 0) + file.assertionResults.length;
    }

    return {
      codeCoverage: await measureCodeCoverage(installDir, lockedDir),
      commit: commit.trim(),
      locked: toSuiteRun(lockedReport, lockedVersion ?? 'unknown'),
      matrix,
      testsByRule,
    };
  } finally {
    removeDir(tempDir);
  }
}

function toRunRow(suiteRun: SuiteRun, note = ''): string {
  const { failed, passed, stylelintVersion, total } = suiteRun;
  const result = total === 0 ? 'No test file loads' : `${passed} / ${total}`;

  return `| ${stylelintVersion}${note} | ${result} | ${failed} |`;
}

function toFailureList(runs: SuiteRun[]): string {
  const failures = runs
    .filter((suiteRun) => suiteRun.failureExamples.length > 0)
    .map(({ failureExamples, failuresByRule, stylelintVersion }) => {
      const scope = Object.entries(failuresByRule)
        .sort(([first], [second]) => first.localeCompare(second))
        .map(([group, count]) => `${count} in \`${group}\``)
        .join(', ');
      const examples = failureExamples.map(
        (example) => `\`${example.replaceAll('`', "'")}\``,
      );

      return `- **${stylelintVersion}:** ${scope}. ${examples.join('; ')}`;
    });

  return failures.length === 0
    ? ''
    : `Why runs failed, with one example of each kind of error:\n\n${failures.join('\n')}\n`;
}

export function toTestsSection({
  codeCoverage,
  commit,
  locked,
  matrix,
  testsByRule,
}: Awaited<ReturnType<typeof measureTests>>): string {
  return `## Tests

The version's own test suite, run from commit \`${commit.slice(0, 7)}\`. The suite runs on the lowest and latest release of each Stylelint major the version claims to support.

| Stylelint | Passed | Failed |
| :-- | :-- | :-- |
${[toRunRow(locked, ' (locked)'), ...matrix.map((suiteRun) => toRunRow(suiteRun))].join('\n')}

${toFailureList([locked, ...matrix])}
| Test file | Tests |
| :-- | :-- |
${Object.entries(testsByRule)
  .sort(([first], [second]) => first.localeCompare(second))
  .map(
    ([group, count]) =>
      `| ${group === 'other' ? 'Other test files' : `\`${group}\``} | ${count} |`,
  )
  .join('\n')}

| Code covered by the tests | Result |
| :-- | :-- |
${Object.entries(codeCoverage)
  .map(
    ([measure, percentage]) =>
      `| ${measure.charAt(0).toUpperCase()}${measure.slice(1)} | ${percentage}% |`,
  )
  .join('\n')}
`;
}
