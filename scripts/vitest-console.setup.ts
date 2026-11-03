import { consoleGuard } from '../tooling/jest/console-guard';
import globalSetup from './jest-global-setup.mjs';

globalSetup();
const guard = consoleGuard((method, record) => {
  const spy = vi.spyOn(console, method).mockImplementation(record);
  return () => spy.mockRestore();
});
beforeEach(guard.before);
afterEach(guard.after);
