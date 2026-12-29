/**
 * Records how long each rule takes on the real-world fixtures, next to the
 * built-in rules that do the same work. Each run is a separate process under
 * Stylelint's `TIMING`, and each rule's time is the median of the runs.
 * Timings depend on the machine, so compare two versions only when they were
 * recorded on the same machine in one session.
 */

import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { getFixtures } from './fixtures.ts';
import { BUILT_IN_CONFIG } from './lint-case.ts';
import type { PerformanceRunOptions } from './performance-run.ts';
import type { Subject } from './subject.ts';

const RUNS = 5;
const RUNNER = join(import.meta.dirname, 'performance-run.ts');

/** A row of Stylelint's `TIMING` table, such as `| 1 | color-no-invalid-hex | 1.234 | 5.0% |` */
const timingRowPattern = /^\|\s*\d+\s*\|\s*(\S+)\s*\|\s*([\d.]+)\s*\|/;

const runFile = promisify(execFile);

interface RuleTime {
  medianMs: number;
  name: string;
}

function getMedian(values: number[]): number {
  return values.toSorted((first, second) => first - second)[
    Math.floor(values.length / 2)
  ] as number;
}

function parseTimingTable(output: string): Map<string, number> {
  return new Map(
    output.split('\n').flatMap((line): [string, number][] => {
      const match = timingRowPattern.exec(line);

      return match?.[1] && match[2] ? [[match[1], Number(match[2])]] : [];
    }),
  );
}

export async function measurePerformance(subject: Subject) {
  const options: PerformanceRunOptions = {
    files: getFixtures().flatMap(({ files, syntax }) =>
      files.map((path) => ({ customSyntax: subject.syntaxPaths[syntax], path })),
    ),
    languageOptions: BUILT_IN_CONFIG.languageOptions,
    pluginsPath: subject.pluginsPath,
    rules: {
      ...BUILT_IN_CONFIG.rules,
      ...Object.fromEntries(subject.ruleNames.map((ruleName) => [ruleName, true])),
    },
    stylelintPath: subject.stylelintPath,
  };
  const timings: Map<string, number>[] = [];

  // One at a time, because runs side by side would slow each other down
  for (let index = 0; index < RUNS; index += 1) {
    const { stdout } = await runFile(
      process.execPath,
      [RUNNER, JSON.stringify(options)],
      { env: { ...process.env, TIMING: 'all' } },
    );

    timings.push(parseTimingTable(stdout));
  }

  function toRuleTime(name: string): RuleTime {
    return {
      medianMs: getMedian(
        timings.map((timing) => {
          const time = timing.get(name);

          if (time === undefined) {
            throw new Error(`Stylelint gave no time for ${name}`);
          }

          return time;
        }),
      ),
      name,
    };
  }

  return {
    builtInRules: Object.keys(BUILT_IN_CONFIG.rules).map(toRuleTime),
    fileCount: options.files.length,
    rules: subject.ruleNames.map(toRuleTime),
    runs: RUNS,
  };
}

function toTable(rules: RuleTime[]): string {
  const total = rules.reduce((sum, { medianMs }) => sum + medianMs, 0);

  return `| Rule | Median (ms) |
| --- | ---: |
${rules
  .toSorted((first, second) => second.medianMs - first.medianMs)
  .map(({ medianMs, name }) => `| \`${name}\` | ${medianMs.toFixed(1)} |`)
  .join('\n')}
| **Total** | **${total.toFixed(1)}** |`;
}

export function toPerformanceSection({
  builtInRules,
  fileCount,
  rules,
  runs,
}: Awaited<ReturnType<typeof measurePerformance>>): string {
  return `## Performance

The median time of each rule over ${runs} runs, linting all ${fileCount} real-world files, measured with Stylelint's \`TIMING\`. Times depend on the machine, so compare versions recorded on the same machine in one session.

${toTable(rules)}

Stylelint's own rules, for reference:

${toTable(builtInRules)}
`;
}
