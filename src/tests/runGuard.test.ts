import { describe, expect, it } from 'vitest';
import { createRunGuard } from '../engine/runGuard';

describe('createRunGuard', () => {
  it('returns monotonic ids where only the latest active id is current', () => {
    const guard = createRunGuard();
    const first = guard.begin();
    expect(guard.isCurrent(first)).toBe(true);

    const second = guard.begin();
    expect(second).toBeGreaterThan(first);
    expect(guard.isCurrent(first)).toBe(false);
    expect(guard.isCurrent(second)).toBe(true);
  });

  it('invalidates active id on cancel and keeps it stale across rapid cancel-restart', () => {
    const guard = createRunGuard();
    const run1 = guard.begin();
    expect(guard.isCurrent(run1)).toBe(true);

    guard.cancel();
    expect(guard.isCurrent(run1)).toBe(false);

    // Rapid restart (e.g. double-tap Space) must not revive the cancelled loop.
    const run2 = guard.begin();
    expect(guard.isCurrent(run1)).toBe(false);
    expect(guard.isCurrent(run2)).toBe(true);
  });
});
