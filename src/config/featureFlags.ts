/**
 * Reversible studio mode visibility flags.
 * Flip `showClassicStripModes` back to `true` to restore `Solo Frame` and `Split L | R`
 * in both `WelcomeCover` and `BoothHeader` without rewriting any strip logic.
 */
export const FEATURE_FLAGS = {
  showClassicStripModes: false,
} as const;
