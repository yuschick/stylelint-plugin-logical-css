/**
 * Records what the published package does on each Stylelint it claims to
 * support, loaded by name from a config file, as projects load it. The test
 * suite can't show this, because it passes the plugin's source to Stylelint.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { mapStylelintVersions } from './stylelint-versions.ts';
import type { Subject } from './subject.ts';
import {
  getFirstLine,
  installPackages,
  makeTempDir,
  PACKAGE_NAME,
  removeDir,
  run,
} from './subject.ts';

// One problem for each kind of rule: a property, a unit and a keyword
const CODE = 'a { width: 10vw; float: left }\n';
const FIXED = 'a { inline-size: 10vi; float: inline-start }\n';
const PROBLEM_COUNT = 3;

interface CompatibilityResult {
  canFix: boolean;
  canReport: boolean;
  error?: string;
  stylelintVersion: string;
}

// Runs in the folder of each version, so it can only use what is installed there
const RUNNER = `import stylelint from 'stylelint';

const options = { files: 'fixture.css' };

try {
  const { results } = await stylelint.lint(options);
  const messages = results[0].warnings.map((warning) => typeof warning.text);

  await stylelint.lint({ ...options, fix: true });
  console.log(JSON.stringify({ messages }));
} catch (error) {
  console.log(JSON.stringify({ error: String(error) }));
}
`;

async function measureVersion(
  subject: Subject,
  tempDir: string,
  stylelintVersion: string,
): Promise<CompatibilityResult> {
  const dir = join(tempDir, stylelintVersion);

  await run('mkdir', [dir], tempDir);
  await installPackages(dir, [subject.packageSpec, `stylelint@${stylelintVersion}`]);
  writeFileSync(join(dir, 'fixture.css'), CODE);
  writeFileSync(join(dir, 'runner.mjs'), RUNNER);
  writeFileSync(
    join(dir, '.stylelintrc.json'),
    JSON.stringify({
      plugins: [PACKAGE_NAME],
      rules: Object.fromEntries(subject.ruleNames.map((ruleName) => [ruleName, true])),
    }),
  );

  const { error, messages = [] } = JSON.parse(
    await run(process.execPath, ['runner.mjs'], dir),
  ) as { error?: string; messages?: string[] };

  return {
    canFix: readFileSync(join(dir, 'fixture.css'), 'utf8') === FIXED,
    // Stylelint 14.0 passes a message function through, which its formatters crash on
    canReport:
      messages.length === PROBLEM_COUNT &&
      messages.every((messageType) => messageType === 'string'),
    error: error === undefined ? undefined : getFirstLine(error),
    stylelintVersion,
  };
}

export async function measureCompatibility(
  subject: Subject,
): Promise<CompatibilityResult[]> {
  const tempDir = makeTempDir('compatibility');

  try {
    return await mapStylelintVersions(subject.stylelintRange, (stylelintVersion) =>
      measureVersion(subject, tempDir, stylelintVersion),
    );
  } finally {
    removeDir(tempDir);
  }
}

export function toCompatibilitySection(results: CompatibilityResult[]): string {
  return `## Compatibility

What the published package does on the lowest and latest release of each Stylelint major it claims to support, loaded by name from a config file.

| Stylelint | Reports | Fixes | Error |
| :-- | :-- | :-- | :-- |
${results
  .map(
    ({ canFix, canReport, error, stylelintVersion }) =>
      `| ${stylelintVersion} | ${canReport ? 'Yes' : 'No'} | ${canFix ? 'Yes' : 'No'} | ${error === undefined ? '' : `\`${error}\``} |`,
  )
  .join('\n')}
`;
}
