import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';

const script = resolve('scripts/check-adr-status.mjs');

describe('ADR status command', () => {
  it.each([
    ['Proposed', 1],
    ['Accepted', 0],
    ['Superseded', 0],
    ['Rejected', 0],
  ])('%s exits %s', (status, expected) => {
    const root = mkdtempSync(resolve(tmpdir(), 'adr-status-'));
    const directory = resolve(root, '.agents/decisions');
    mkdirSync(directory, { recursive: true });
    writeFileSync(
      resolve(directory, '0001-example.md'),
      `# Example\n\n- **Status:** ${status}\n\nProposed in prose.\n`,
    );
    const run = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
    expect(run.status).toBe(expected);
    if (expected === 1) {
      expect(run.stderr).toContain('.agents/decisions/0001-example.md');
    }
  });

  it('accepts the repository corpus', () => {
    expect(spawnSync(process.execPath, [script], { encoding: 'utf8' }).status).toBe(0);
  });
});
