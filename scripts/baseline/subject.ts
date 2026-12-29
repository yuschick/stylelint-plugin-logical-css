/**
 * Loads the version a baseline measures, called the subject: either this
 * checkout, built and packed, or a published version. Both are installed from
 * a package into a temporary folder, with the same Stylelint, so the plugin is
 * the only difference between two baselines.
 */

import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

import type { LinterResult } from 'stylelint';

export const ROOT = resolve(import.meta.dirname, '../..');
export const PACKAGE_NAME = 'stylelint-plugin-logical-css';
export const NAMESPACE = 'logical-css';

/** Used for every version. Record the older baselines again after changing it. */
const STYLELINT_VERSION = '18.3.0';

const runFile = promisify(execFile);

/**
 * Stylelint's own config type, loosened, because the version this repository
 * installs may not know a setting that the measured version has
 */
export interface LintConfig {
  languageOptions?: Record<string, unknown>;
  plugins?: unknown[];
  rules: Record<string, unknown>;
}

export interface LintOptions {
  code: string;
  config: LintConfig;
  customSyntax?: string;
  fix?: boolean;
}

export interface Linter {
  lint: (options: LintOptions) => Promise<LinterResult>;
}

export type Syntax = 'css' | 'less' | 'scss';

export interface Subject {
  cleanUp: () => void;
  /** The Git reference holding this version's source, such as `v2.1.1` */
  gitRef: string;
  linter: Linter;
  /** The folder of the plugin's package, holding its `package.json` */
  packageDir: string;
  /** What npm installs: a version, or the path of a tarball */
  packageSpec: string;
  plugins: unknown[];
  /** The module that exports the plugins, for a child process to import */
  pluginsPath: string;
  ruleNames: string[];
  /** Stylelint's entry module, for a child process to import */
  stylelintPath: string;
  /** The versions the plugin claims to support, such as `^16.7.0 || ^17.0.0` */
  stylelintRange: string;
  stylelintVersion: string;
  /** The path of each custom syntax, or `undefined` for plain CSS */
  syntaxPaths: Record<Syntax, string | undefined>;
  version: string;
}

export function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function findStringField(value: unknown, field: string): string | undefined {
  const fieldValue = isRecord(value) ? value[field] : undefined;

  return typeof fieldValue === 'string' ? fieldValue : undefined;
}

export function getFirstLine(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);

  return message.split('\n')[0] ?? message;
}

export function makeTempDir(purpose: string): string {
  return mkdtempSync(join(tmpdir(), `${NAMESPACE}-${purpose}-`));
}

export function removeDir(path: string) {
  rmSync(path, { force: true, recursive: true });
}

export async function run(command: string, args: string[], cwd: string): Promise<string> {
  const { stdout } = await runFile(command, args, { cwd, maxBuffer: 64 * 1024 * 1024 });

  return stdout;
}

/**
 * Installs packages into a folder, without a lockfile or install scripts. npm
 * also installs what the folder's own `package.json` lists, so an empty one is
 * written first when it has none, and npm doesn't look for one in the folders
 * above.
 */
export async function installPackages(dir: string, packages: string[]) {
  const manifestPath = join(dir, 'package.json');

  if (!existsSync(manifestPath)) {
    writeFileSync(manifestPath, '{}');
  }

  await run(
    'npm',
    [
      'install',
      '--no-save',
      '--no-package-lock',
      '--no-audit',
      '--no-fund',
      '--ignore-scripts',
      '--legacy-peer-deps',
      ...packages,
    ],
    dir,
  );
}

// `createPlugin()` returns the rule, while an ESM default import may wrap it
export function findRuleEntry(plugin: unknown): Record<string, unknown> | undefined {
  if (!isRecord(plugin)) {
    return undefined;
  }

  if ('ruleName' in plugin) {
    return plugin;
  }

  return isRecord(plugin.default) ? plugin.default : undefined;
}

async function importDefault(path: string): Promise<unknown> {
  const module: unknown = await import(path);

  if (typeof module !== 'object' || module === null || !('default' in module)) {
    throw new TypeError(`${path} has no default export`);
  }

  return module.default;
}

// Stylelint's default export is a function with `lint` attached
function isLinter(value: unknown): value is Linter {
  return (
    (typeof value === 'object' || typeof value === 'function') &&
    value !== null &&
    'lint' in value &&
    typeof value.lint === 'function'
  );
}

export async function importLinter(path: string): Promise<Linter> {
  const linter = await importDefault(path);

  if (!isLinter(linter)) {
    throw new TypeError(`${path} is not Stylelint`);
  }

  return linter;
}

export async function importPlugins(path: string): Promise<unknown[]> {
  const plugins = await importDefault(path);

  if (!Array.isArray(plugins)) {
    throw new TypeError(`${path} does not export a list of plugins`);
  }

  return plugins;
}

export async function importConfig(path: string): Promise<Record<string, unknown>> {
  const config = await importDefault(path);

  if (!isRecord(config)) {
    throw new TypeError(`${path} does not export a config`);
  }

  return config;
}

// Builds and packs this checkout, so `local` is measured as npm would ship it
async function packCheckout(dir: string): Promise<string> {
  await run('npm', ['run', 'build'], ROOT);

  const output: unknown = JSON.parse(
    await run('npm', ['pack', '--json', '--pack-destination', dir], ROOT),
  );
  const filename = findStringField(
    Array.isArray(output) ? output[0] : undefined,
    'filename',
  );

  if (filename === undefined) {
    throw new TypeError('npm pack returned an unexpected result');
  }

  return join(dir, filename);
}

export async function loadSubject(version: string | undefined): Promise<Subject> {
  const installDir = makeTempDir('subject');

  try {
    const packageSpec =
      version === undefined
        ? await packCheckout(installDir)
        : `${PACKAGE_NAME}@${version}`;

    await installPackages(installDir, [
      packageSpec,
      `stylelint@${STYLELINT_VERSION}`,
      'postcss-less@6',
      'postcss-scss@4',
    ]);

    const installRequire = createRequire(join(installDir, 'package.json'));
    const packageDir = join(installDir, 'node_modules', PACKAGE_NAME);
    const manifest = readJson(join(packageDir, 'package.json'));
    // `require.resolve()` would find a CommonJS build, which Stylelint doesn't load
    const pluginsPath = join(
      packageDir,
      findStringField(manifest, 'module') ??
        findStringField(manifest, 'main') ??
        'dist/index.mjs',
    );
    const stylelintPath = installRequire.resolve('stylelint');
    const plugins = await importPlugins(pluginsPath);

    return {
      cleanUp: () => {
        removeDir(installDir);
      },
      gitRef: version === undefined ? 'HEAD' : `v${version}`,
      linter: await importLinter(stylelintPath),
      packageDir,
      packageSpec,
      plugins,
      pluginsPath,
      ruleNames: plugins
        .flatMap((plugin) => findStringField(findRuleEntry(plugin), 'ruleName') ?? [])
        .sort(),
      stylelintPath,
      stylelintRange:
        findStringField(
          isRecord(manifest) ? manifest.peerDependencies : undefined,
          'stylelint',
        ) ?? '',
      stylelintVersion: STYLELINT_VERSION,
      syntaxPaths: {
        css: undefined,
        less: installRequire.resolve('postcss-less'),
        scss: installRequire.resolve('postcss-scss'),
      },
      version: version ?? 'local',
    };
  } catch (error) {
    removeDir(installDir);
    throw error;
  }
}
