import { setImmediate } from 'node:timers';
import { format } from 'node:util';

export function consoleGuard(
  mock: (method: 'warn' | 'error', record: (...values: unknown[]) => void) => () => void,
) {
  const warningProcess = process.getBuiltinModule('process');
  const warnings: string[] = [];
  const restorers: (() => void)[] = [];
  const recordWarning = (warning: Error) => {
    warnings.push(`${warning.name}: ${warning.message}`);
  };
  return {
    before() {
      warnings.length = 0;
      restorers.push(
        ...(['warn', 'error'] as const).map((method) =>
          mock(method, (...values) => {
            warnings.push(
              `console.${method} was called during this test: ${format(...values)}. Fix the cause; a test that expects a warning mocks console.${method} itself and asserts the call.`,
            );
          }),
        ),
      );
      warningProcess.on('warning', recordWarning);
      process.on('warning', recordWarning);
    },
    async after() {
      await new Promise<void>((resolve) => setImmediate(resolve));
      warningProcess.off('warning', recordWarning);
      process.off('warning', recordWarning);
      restorers.splice(0).forEach((restore) => {
        restore();
      });
      if (warnings.length > 0) throw new Error(warnings.join('\n'));
    },
  };
}
