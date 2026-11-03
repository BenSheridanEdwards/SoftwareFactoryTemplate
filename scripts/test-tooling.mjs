import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const jest = spawnSync('node_modules/.bin/jest', ['--selectProjects', 'tooling', ...args], {
  stdio: 'inherit',
});
if (jest.status !== 0) process.exit(jest.status ?? 1);
const vitest = spawnSync('node_modules/.bin/vitest', ['run', '--project', 'scripts', ...args], {
  stdio: 'inherit',
});
process.exitCode = vitest.status ?? 1;
