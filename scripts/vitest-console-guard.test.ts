import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { isInherited } from './jest-global-setup.mjs';

const root = resolve('.');
mkdirSync(join(root, '.scratch'), { recursive: true });
const directory = mkdtempSync(join(root, '.scratch/vitest-console-'));

afterAll(() => {
  rmSync(directory, { recursive: true, force: true });
});

function runTest(environment: string, body: string) {
  const file = join(directory, 'console.test.ts');
  writeFileSync(file, body);
  const configFile = join(directory, 'vitest.config.mjs');
  writeFileSync(
    configFile,
    `export default ${JSON.stringify({
      test: {
        root: directory,
        environment,
        globals: true,
        setupFiles: [join(root, 'scripts/vitest-console.setup.ts')],
      },
    })}`,
  );
  const result = spawnSync(
    join(root, 'node_modules/.bin/vitest'),
    ['run', '--config', configFile],
    {
      encoding: 'utf8',
      env: Object.fromEntries(Object.entries(process.env).filter(([name]) => isInherited(name))),
      timeout: 20_000,
    },
  );
  return { status: result.status, output: result.stdout + result.stderr };
}

describe.each(['node', 'jsdom'])('the Vitest console guard in %s', (environment) => {
  it.each(['warn', 'error'])('fails a test that calls console.%s', (method) => {
    const result = runTest(environment, `it('warns', () => { console.${method}('x'); });`);
    expect(result.output).toContain(`console.${method} was called during this test: x`);
    expect(result.status).toBe(1);
  });

  it('fails a test that emits a Node deprecation warning', () => {
    const result = runTest(
      environment,
      `it('warns', () => {
        process.emitWarning('old', 'DeprecationWarning');
      });`,
    );
    expect(result.output).toContain('DeprecationWarning: old');
    expect(result.status).toBe(1);
  });

  it('allows a test to mock and assert its expected warning', () => {
    const result = runTest(
      environment,
      `it('expects a warning', () => {
        const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        console.warn('x');
        expect(warning).toHaveBeenCalledWith('x');
        warning.mockRestore();
      });`,
    );
    expect(result.output).toContain('1 passed');
    expect(result.status).toBe(0);
  });

  it('passes a clean test', () => {
    const result = runTest(environment, `it('is clean', () => { expect(1).toBe(1); });`);
    expect(result.output).toContain('1 passed');
    expect(result.status).toBe(0);
  });
});
