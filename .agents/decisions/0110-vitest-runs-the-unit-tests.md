# 110. Vitest runs the unit tests

- **Status:** Accepted
- **Date:** 2026-11-03

## Context

The stack decision approves replacing Jest with Vitest. Move one project at a
time so tests keep running throughout the migration.

## Decision

Add exact-pinned `vitest@5.0.5` as a development dependency. Keep Vite at its
existing version. Commit the lockfile and install with the frozen lockfile.

K18 moves scripts to a node project with globals. K19 moves tooling and api.
K20 moves web and UI with coverage. K21 removes Jest after the last project
moves. Jest and Vitest run side by side until then.

Reuse the child-process environment allowlist unchanged. Port the console
guard from "Fail tests on console warnings and errors" to Vitest and prove the
same warning, error, process-warning, expected-warning and clean cases.
Keep the integration and contract projects on Jest during this step.

Keep CI lanes through `test:tooling`: pass the same shard index and count to
both runners. Each runner partitions its own files once. The ordinary and
coverage commands run both suites; scripts do not collect coverage.

Replace the configured-approver test's isolated CommonJS reload with
`vi.resetModules()` and a dynamic import, restoring the environment afterwards.

## Consequences

Runner ownership and shard tests check that every test still runs once.
Coverage thresholds and product behaviour stay unchanged. Keep separate
TypeScript globals for scripts while the other projects use Jest.
