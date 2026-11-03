import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'node:util';
import { toHaveNoViolations } from 'jest-axe';
import { consoleGuard } from './console-guard';

expect.extend(toHaveNoViolations);
Object.assign(globalThis, { TextDecoder, TextEncoder });
const guard = consoleGuard((method, record) => {
  const spy = jest.spyOn(console, method).mockImplementation(record);
  return () => spy.mockRestore();
});
beforeEach(guard.before);
afterEach(guard.after);
