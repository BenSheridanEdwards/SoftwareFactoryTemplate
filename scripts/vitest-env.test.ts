import { execFileSync } from 'node:child_process';
import { isInherited } from './jest-global-setup.mjs';

it('a Vitest child inherits only the allowlisted environment', () => {
  const names: string[] = JSON.parse(
    execFileSync(
      process.execPath,
      ['-e', 'console.log(JSON.stringify(Object.keys(process.env)))'],
      {
        encoding: 'utf8',
      },
    ),
  );
  expect(names.filter((name) => !isInherited(name))).toEqual([]);
});
