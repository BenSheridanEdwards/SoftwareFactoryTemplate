import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

it('test:tooling covers every scripts test exactly once across shards', () => {
  const root = process.cwd();
  const scripts = JSON.parse(readFileSync('package.json', 'utf8')).scripts;
  expect(scripts['test:tooling']).toBe('node scripts/test-tooling.mjs');
  const files: { file: string }[] = JSON.parse(
    execFileSync('node_modules/.bin/vitest', ['list', '--json', '--filesOnly'], {
      encoding: 'utf8',
    }),
  );
  const paths = files.map(({ file }) => relative(root, file)).sort();
  const directory = mkdtempSync(resolve('.scratch/vitest-shards-'));
  try {
    symlinkSync(join(root, 'node_modules'), join(directory, 'node_modules'));
    writeFileSync(join(directory, 'package.json'), JSON.stringify({ type: 'module' }));
    writeFileSync(
      join(directory, 'jest.config.cjs'),
      'module.exports = { testMatch: ["**/tooling/**/*.test.ts"] };',
    );
    mkdirSync(join(directory, 'tooling'));
    writeFileSync(
      join(directory, 'tooling/fixture.test.ts'),
      "test('tooling', () => expect(1).toBe(1));",
    );
    writeFileSync(
      join(directory, 'vitest.config.mjs'),
      'export default { test: { projects: [{ test: { name: "scripts", include: ["scripts/**/*.test.ts"], globals: true } }] } };',
    );
    paths.forEach((path) => {
      mkdirSync(dirname(join(directory, path)), { recursive: true });
      writeFileSync(
        join(directory, path),
        `import { appendFileSync } from 'node:fs'; test('retained', () => { appendFileSync(${JSON.stringify(join(directory, 'ran.jsonl'))}, JSON.stringify(${JSON.stringify(path)}) + '\\n'); expect(1).toBe(1); });`,
      );
    });
    const shards = Array.from({ length: 3 }, (_, index) => {
      execFileSync(
        process.execPath,
        [join(root, 'scripts/test-tooling.mjs'), '--shard', `${index + 1}/3`, '--passWithNoTests'],
        { cwd: directory, encoding: 'utf8' },
      );
      const ran = join(directory, 'ran.jsonl');
      const paths: string[] = readFileSync(ran, 'utf8')
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line));
      writeFileSync(ran, '');
      return paths;
    });
    expect(shards.flat().sort()).toEqual(paths);
    expect(new Set(shards.flat()).size).toBe(paths.length);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}, 60_000);
