import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function list(shard?: string) {
  const tests: { file: string; name: string }[] = JSON.parse(
    execFileSync(
      'node_modules/.bin/vitest',
      ['list', '--json', '--project', 'scripts', ...(shard ? ['--shard', shard] : [])],
      { encoding: 'utf8' },
    ),
  );
  return tests.map(({ file, name }) => `${file}:${name}`).sort();
}

it('test:tooling covers every scripts test exactly once across shards', () => {
  const scripts = JSON.parse(readFileSync('package.json', 'utf8')).scripts;
  expect(scripts['test:tooling']).toBe('node scripts/test-tooling.mjs');
  const all = list();
  expect(all.length).toBeGreaterThan(0);
  [2, 3].forEach((count) => {
    const partition = Array.from({ length: count }, (_, index) => list(`${index + 1}/${count}`))
      .flat()
      .sort();
    expect(partition).toEqual(all);
    expect(new Set(partition).size).toBe(all.length);
  });
});
