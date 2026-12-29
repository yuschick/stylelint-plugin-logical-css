/**
 * Runs a measurement on the lowest and latest release of every Stylelint major
 * that a version of the plugin claims to support.
 */

import { ROOT, run } from './subject.ts';

/** One range in a peer dependency, such as `^16.7.0` in `^16.7.0 || ^17.0.0` */
const caretRangePattern = /^\^(\d+)\.(\d+)\.(\d+)$/;

/** Installs at the same time. More would only compete for the CPU. */
const CONCURRENCY = 4;

async function getStylelintVersions(peerRange: string): Promise<string[]> {
  const versions = await Promise.all(
    peerRange.split('||').map(async (range) => {
      const match = caretRangePattern.exec(range.trim());

      if (!match) {
        throw new Error(`Can't read the Stylelint range "${range}"`);
      }

      const output: unknown = JSON.parse(
        await run('npm', ['view', `stylelint@^${match[1]}`, 'version', '--json'], ROOT),
      );
      const latest: unknown = Array.isArray(output) ? output.at(-1) : output;

      return [`${match[1]}.${match[2]}.${match[3]}`, String(latest)];
    }),
  );

  return [...new Set(versions.flat())];
}

/** Gives the results in the order of the versions */
export async function mapStylelintVersions<Result>(
  peerRange: string,
  measure: (stylelintVersion: string) => Promise<Result>,
): Promise<Result[]> {
  const versions = await getStylelintVersions(peerRange);
  const results: Result[] = [];
  const queue = [...versions.entries()];

  async function runQueue() {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [index, stylelintVersion] = next;

      results[index] = await measure(stylelintVersion);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, runQueue));

  return results;
}
