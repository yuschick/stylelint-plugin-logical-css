/**
 * Records what a version offers: its rules, which of them fix problems, its
 * presets, and which rules have a documentation page of their own.
 */

import { join } from 'node:path';

import type { Subject } from './subject.ts';
import {
  findRuleEntry,
  findStringField,
  importConfig,
  isRecord,
  NAMESPACE,
  readJson,
  ROOT,
  run,
} from './subject.ts';

/** A preset's export path, such as `./configs/recommended`, but not `./package.json` */
const presetExportPattern = /^\.\/configs\/([\w-]+)$/;

/** A rule's page, such as `src/rules/require-logical-units/README.md` */
const ruleDocPattern = /^src\/rules\/([\w-]+)\/README\.md$/;

interface RuleSummary {
  hasDocPage: boolean;
  isDeprecated: boolean;
  isFixable: boolean;
  name: string;
  presets: string[];
}

interface Inventory {
  presets: { name: string; rules: string[] }[];
  rules: RuleSummary[];
}

function getMeta(entry: Record<string, unknown>): Record<string, unknown> {
  const { rule } = entry;
  const meta: unknown =
    typeof rule === 'function' && 'meta' in rule ? rule.meta : undefined;

  return isRecord(meta) ? meta : {};
}

function findImportTarget(target: unknown): string | undefined {
  if (typeof target === 'string') {
    return target;
  }

  return findStringField(target, 'import') ?? findStringField(target, 'default');
}

async function getPresets(packageDir: string): Promise<Inventory['presets']> {
  const manifest = readJson(join(packageDir, 'package.json'));
  const exportsField = isRecord(manifest) ? manifest.exports : undefined;
  const presets: Inventory['presets'] = [];

  for (const [exportPath, target] of Object.entries(
    isRecord(exportsField) ? exportsField : {},
  )) {
    const name = presetExportPattern.exec(exportPath)?.[1];
    const importTarget = findImportTarget(target);

    if (name === undefined || importTarget === undefined) {
      continue;
    }

    const { rules } = await importConfig(join(packageDir, importTarget));

    presets.push({ name, rules: isRecord(rules) ? Object.keys(rules).sort() : [] });
  }

  return presets.sort((first, second) => first.name.localeCompare(second.name));
}

export async function measureInventory(subject: Subject): Promise<Inventory> {
  const presets = await getPresets(subject.packageDir);
  const files = await run(
    'git',
    ['ls-tree', '-r', '--name-only', subject.gitRef, 'src/rules'],
    ROOT,
  );
  const docPages = new Set(
    files.split('\n').flatMap((file) => ruleDocPattern.exec(file)?.[1] ?? []),
  );
  const rules = subject.plugins
    .flatMap((plugin) => {
      const entry = findRuleEntry(plugin);
      const name = findStringField(entry, 'ruleName');

      if (entry === undefined || name === undefined) {
        return [];
      }

      const meta = getMeta(entry);

      return [
        {
          hasDocPage: docPages.has(name.replace(`${NAMESPACE}/`, '')),
          isDeprecated: meta.deprecated === true,
          isFixable: meta.fixable === true,
          name,
          presets: presets
            .filter((preset) => preset.rules.includes(name))
            .map((preset) => preset.name),
        },
      ];
    })
    .sort((first, second) => first.name.localeCompare(second.name));

  return { presets, rules };
}

export function toInventorySection({ presets, rules }: Inventory): string {
  return `## Inventory

| Measure | Result |
| :-- | :-- |
| Rules | ${rules.length} |
| Fixable rules | ${rules.filter((rule) => rule.isFixable).length} |
| Deprecated rules | ${rules.filter((rule) => rule.isDeprecated).length} |
| Rules with their own doc page | ${rules.filter((rule) => rule.hasDocPage).length} |
| Presets | ${presets.map((preset) => `\`${preset.name}\` (${preset.rules.length} rules)`).join(', ')} |

| Rule | Fixable | Doc page | Presets |
| :-- | :-- | :-- | :-- |
${rules.map((rule) => `| \`${rule.name}\` | ${rule.isFixable ? 'Yes' : ''} | ${rule.hasDocPage ? 'Yes' : ''} | ${rule.presets.join(', ')} |`).join('\n')}
`;
}
