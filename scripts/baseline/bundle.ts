/**
 * Records what installing the plugin costs: the published tarball, what an
 * install adds to `node_modules`, and the JavaScript it ships. Stylelint is a
 * peer dependency, so it is left out of every number.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import type { Subject } from './subject.ts';
import {
  findStringField,
  installPackages,
  isRecord,
  makeTempDir,
  PACKAGE_NAME,
  readJson,
  removeDir,
  run,
} from './subject.ts';

/** A JavaScript file, such as `index.mjs` or `index.cjs`, but not `index.d.mts` */
const javascriptFilePattern = /\.[cm]?js$/;

/** A type declaration file, such as `index.d.mts` */
const declarationFilePattern = /\.d\.[cm]?ts$/;

/** The folder of an installed package, scoped or not, at any depth */
const installedPackagePattern = /node_modules\/(@[^/]+\/)?[^/@]+$/;

function getFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

function getSize(files: string[]): number {
  return files.reduce((total, file) => total + statSync(file).size, 0);
}

function getExportConditions(exportsField: unknown): string[] {
  const conditions = Object.values(isRecord(exportsField) ? exportsField : {}).flatMap(
    (target) => (isRecord(target) ? Object.keys(target) : []),
  );

  return [...new Set(conditions)].sort();
}

function getField(value: unknown, field: string): unknown {
  return isRecord(value) ? value[field] : undefined;
}

export async function measureBundle(subject: Subject) {
  const installDir = makeTempDir('package');

  try {
    const [packOutput] = await Promise.all([
      run('npm', ['pack', '--dry-run', '--json', subject.packageSpec], installDir),
      installPackages(installDir, [subject.packageSpec]),
    ]);
    const packed: unknown = JSON.parse(packOutput);
    const tarball: unknown = Array.isArray(packed) ? packed[0] : undefined;
    const nodeModulesDir = join(installDir, 'node_modules');
    const packageDir = join(nodeModulesDir, PACKAGE_NAME);
    const manifest = readJson(join(packageDir, 'package.json'));
    const installedFiles = getFiles(nodeModulesDir);
    const packageFiles = getFiles(packageDir);
    const javascriptFiles = packageFiles.filter((file) =>
      javascriptFilePattern.test(file),
    );
    const dependencies = getField(manifest, 'dependencies');

    return {
      install: {
        packageCount: installedFiles.filter(
          (file) =>
            file.endsWith('/package.json') &&
            installedPackagePattern.test(file.slice(0, -'/package.json'.length)),
        ).length,
        size: getSize(installedFiles),
      },
      javascript: {
        fileCount: javascriptFiles.length,
        gzipSize: javascriptFiles.reduce(
          (total, file) => total + gzipSync(readFileSync(file)).length,
          0,
        ),
        size: getSize(javascriptFiles),
      },
      manifest: {
        dependencies: isRecord(dependencies) ? Object.keys(dependencies).sort() : [],
        exportConditions: getExportConditions(getField(manifest, 'exports')),
        hasTypes: packageFiles.some((file) => declarationFilePattern.test(file)),
        nodeRange: findStringField(getField(manifest, 'engines'), 'node'),
        stylelintRange: findStringField(
          getField(manifest, 'peerDependencies'),
          'stylelint',
        ),
      },
      tarball: {
        fileCount: packageFiles.length,
        size: Number(getField(tarball, 'size')),
        unpackedSize: Number(getField(tarball, 'unpackedSize')),
      },
    };
  } finally {
    removeDir(installDir);
  }
}

function toKilobytes(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function toCodeList(names: string[]): string {
  return names.map((name) => `\`${name}\``).join(', ') || 'None';
}

// Pipes in a range such as `^17 || ^18` would split a table cell
function toRange(range: string | undefined): string {
  return range === undefined ? 'Not declared' : `\`${range.replaceAll('|', '\\|')}\``;
}

export function toBundleSection({
  install,
  javascript,
  manifest,
  tarball,
}: Awaited<ReturnType<typeof measureBundle>>): string {
  return `## Bundle and install

What installing the plugin costs, without Stylelint, which is a peer dependency.

| Measure | Result |
| :-- | :-- |
| Tarball | ${toKilobytes(tarball.size)} |
| Unpacked | ${toKilobytes(tarball.unpackedSize)}, ${tarball.fileCount} files |
| Installed \`node_modules\` | ${toKilobytes(install.size)}, ${install.packageCount} packages |
| Shipped JavaScript | ${toKilobytes(javascript.size)}, ${toKilobytes(javascript.gzipSize)} gzipped, ${javascript.fileCount} files |
| Runtime dependencies | ${toCodeList(manifest.dependencies)} |
| Module conditions | ${toCodeList(manifest.exportConditions)} |
| Type declarations | ${manifest.hasTypes ? 'Yes' : 'No'} |
| Stylelint peer range | ${toRange(manifest.stylelintRange)} |
| Node engines | ${toRange(manifest.nodeRange)} |
`;
}
