export interface RunGuard {
  begin: () => number;
  cancel: () => void;
  isCurrent: (runId: number) => boolean;
}

/**
 * Monotonic generation guard for async loops (countdowns, media requests).
 * Cancelling increments the generation so an older sleeping loop cannot
 * resume or clobber state after a restart.
 */
export function createRunGuard(): RunGuard {
  let generation = 0;

  return {
    begin() {
      generation += 1;
      return generation;
    },
    cancel() {
      generation += 1;
    },
    isCurrent(runId: number) {
      return generation > 0 && runId === generation;
    },
  };
}
