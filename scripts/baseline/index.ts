/**
 * Records a baseline of the plugin, so each release can be compared with the
 * last using real data. See `baselines/README.md` for each part.
 *
 * Usage: npm run baseline -- [--version <published version>] [--only <part,part>]
 *
 * Without `--version` it builds and records this checkout as `local`, which
 * is gitignored. With one, it installs that version from npm and records it
 * in `baselines/<version>/`.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { measureBundle, toBundleSection } from './bundle.ts';
import { measureCompatibility, toCompatibilitySection } from './compatibility.ts';
import { measureCorrectness, toCorrectnessSection } from './correctness.ts';
import { measureCoverage, toCoverageSection } from './coverage.ts';
import { measureInventory, toInventorySection } from './inventory.ts';
import { measurePerformance, toPerformanceSection } from './performance.ts';
import { measureRealWorld, toRealWorldSection } from './real-world.ts';
import type { Subject } from './subject.ts';
import { loadSubject, ROOT, run } from './subject.ts';
import { measureTests, toTestsSection } from './tests.ts';

interface Part {
  /** Returns the data to store, and the section for `summary.md` */
  measure: (subject: Subject) => Promise<{ data: unknown; section: string }>;
  name: string;
}

function toPart<Data>(
  name: string,
  measure: (subject: Subject) => Promise<Data>,
  toSection: (data: Data) => string,
): Part {
  return {
    measure: async (subject) => {
      const data = await measure(subject);

      return { data, section: toSection(data) };
    },
    name,
  };
}

const parts = [
  toPart('inventory', measureInventory, toInventorySection),
  toPart('bundle', measureBundle, toBundleSection),
  toPart('compatibility', measureCompatibility, toCompatibilitySection),
  toPart('tests', measureTests, toTestsSection),
  toPart('coverage', measureCoverage, toCoverageSection),
  toPart('correctness', measureCorrectness, toCorrectnessSection),
  toPart('real-world', measureRealWorld, toRealWorldSection),
  toPart('performance', measurePerformance, toPerformanceSection),
];

// Each section starts with its own `## ` heading and runs to the next one
function replaceSections(summary: string, sections: string[]): string {
  return sections.reduce((updated, section) => {
    const heading = section.split('\n', 1)[0] ?? '';
    const start = updated.indexOf(`\n${heading}\n`);

    if (start === -1) {
      return `${updated.trimEnd()}\n\n${section}`;
    }

    const next = updated.indexOf('\n## ', start + 1);
    const rest = next === -1 ? '' : `\n${updated.slice(next + 1)}`;

    return `${updated.slice(0, start + 1)}${section.trimEnd()}\n${rest}`;
  }, summary);
}

const { values } = parseArgs({
  options: { only: { type: 'string' }, version: { type: 'string' } },
});
const selectedNames = values.only?.split(',');
const unknownName = selectedNames?.find(
  (name) => !parts.some((part) => part.name === name),
);

if (unknownName !== undefined) {
  throw new Error(
    `Unknown part "${unknownName}". Use ${parts.map((part) => part.name).join(', ')}.`,
  );
}

const selectedParts = parts.filter(
  (part) => !selectedNames || selectedNames.includes(part.name),
);
const subject = await loadSubject(values.version);

async function measurePart({ measure, name }: Part) {
  const result = await measure(subject);

  process.stdout.write(`Measured ${name}\n`);

  return { ...result, name };
}

try {
  // Timings are only reliable when nothing else is running
  const others = await Promise.all(
    selectedParts.filter((part) => part.name !== 'performance').map(measurePart),
  );
  const performancePart = selectedParts.find((part) => part.name === 'performance');
  const results = performancePart
    ? [...others, await measurePart(performancePart)]
    : others;

  const outputDir = join(ROOT, 'baselines', subject.version);
  const summaryPath = join(outputDir, 'summary.md');
  const sections = results.map(({ section }) => section);

  mkdirSync(outputDir, { recursive: true });

  for (const { data, name } of results) {
    writeFileSync(join(outputDir, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
  }

  // `--only` records a subset, so it replaces only its own sections of an
  // existing summary, and adds any that are missing
  if (selectedNames && existsSync(summaryPath)) {
    writeFileSync(
      summaryPath,
      replaceSections(readFileSync(summaryPath, 'utf8'), sections),
    );
  } else if (!selectedNames) {
    writeFileSync(
      summaryPath,
      `# Baseline: ${subject.version}

Recorded by \`npm run baseline\` on ${new Date().toISOString().slice(0, 10)}, with Node ${process.versions.node}. Linting parts use Stylelint ${subject.stylelintVersion}, so the plugin is the only difference between two baselines. The data behind each section is in the JSON file of the same name.

${sections.join('\n')}`,
    );
  }

  await run('npx', ['prettier', '--write', outputDir], ROOT);
  process.stdout.write(`Recorded baselines/${subject.version}/\n`);
} finally {
  subject.cleanUp();
}
