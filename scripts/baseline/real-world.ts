/**
 * Records the problems each rule reports on published stylesheets, next to
 * Stylelint's own rules. A count is neither good nor bad on its own: comparing
 * two versions shows where reports appeared or went away.
 */

import { readFileSync } from 'node:fs';

import type { Fixture } from './fixtures.ts';
import { getFixtures } from './fixtures.ts';
import { BUILT_IN_CONFIG, getPluginConfig } from './lint-case.ts';
import type { LintConfig, Subject } from './subject.ts';
import { getFirstLine } from './subject.ts';

interface FixtureResult {
  /** Problems reported by each rule, including rules with none */
  counts: Record<string, number>;
  /** Files that crashed a rule or failed to parse, with the first line of the error */
  errors: { file: string; message: string }[];
  fileCount: number;
  name: string;
}

async function measureFixture(
  subject: Subject,
  { files, name, syntax }: Fixture,
): Promise<FixtureResult> {
  const configs: LintConfig[] = [getPluginConfig(subject), BUILT_IN_CONFIG];
  const counts: Record<string, number> = Object.fromEntries(
    configs.flatMap(({ rules }) => Object.keys(rules)).map((ruleName) => [ruleName, 0]),
  );
  const errors: FixtureResult['errors'] = [];

  for (const file of files) {
    for (const config of configs) {
      try {
        const { results } = await subject.linter.lint({
          code: readFileSync(file, 'utf8'),
          config,
          customSyntax: subject.syntaxPaths[syntax],
        });

        for (const { rule, text } of results[0]?.warnings ?? []) {
          if (rule in counts) {
            counts[rule] = (counts[rule] ?? 0) + 1;
          } else {
            errors.push({ file: file.slice(file.indexOf('fixtures/')), message: text });
          }
        }
      } catch (error) {
        errors.push({
          file: file.slice(file.indexOf('fixtures/')),
          message: getFirstLine(error),
        });
      }
    }
  }

  return { counts, errors, fileCount: files.length, name };
}

export async function measureRealWorld(subject: Subject): Promise<FixtureResult[]> {
  const results: FixtureResult[] = [];

  for (const fixture of getFixtures()) {
    results.push(await measureFixture(subject, fixture));
  }

  return results;
}

export function toRealWorldSection(fixtures: FixtureResult[]): string {
  const ruleNames = Object.keys(fixtures[0]?.counts ?? {});
  const errors = fixtures.flatMap((fixture) =>
    fixture.errors.map(({ file, message }) => `- \`${file}\`: ${message}`),
  );

  function toTable(rules: string[]): string {
    const totals = fixtures.map(({ counts }) =>
      rules.reduce((total, rule) => total + (counts[rule] ?? 0), 0),
    );

    return `| Rule | ${fixtures.map(({ name }) => name).join(' | ')} |
| --- |${' ---: |'.repeat(fixtures.length)}
${rules
  .map(
    (rule) =>
      `| \`${rule}\` | ${fixtures.map(({ counts }) => counts[rule] ?? 0).join(' | ')} |`,
  )
  .join('\n')}
| **Total** | ${totals.join(' | ')} |`;
  }

  return `## Real-world CSS

Problems reported with every rule turned on, on published stylesheets kept in \`scripts/baseline/fixtures/\`. The SCSS column adds up all ${fixtures.find(({ name }) => name.endsWith('SCSS'))?.fileCount ?? 0} of Bootstrap's source files.

${toTable(ruleNames.filter((name) => !(name in BUILT_IN_CONFIG.rules)))}

Stylelint's own rules, for reference:

${toTable(Object.keys(BUILT_IN_CONFIG.rules))}

${errors.length > 0 ? `Errors:\n\n${errors.join('\n')}` : 'No file crashed a rule or failed to parse.'}
`;
}
