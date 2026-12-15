export type DeleteConfirmChoice = 'always' | 'session' | '24h' | '7d' | 'never';

export type DeleteConfirmPolicy =
  | { mode: 'always' }
  | { mode: 'until'; untilTs: number }
  | { mode: 'never' };

export interface DeleteConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export interface DeleteConfirmStatus {
  active: boolean;
  activeChoice: DeleteConfirmChoice;
  label: string;
}

export interface DeleteConfirmState {
  policy: DeleteConfirmPolicy;
  sessionMuted: boolean;
}

export const DELETE_CONFIRM_LOCAL_KEY = 'boothera:delete-confirm-policy:v1';
export const DELETE_CONFIRM_SESSION_KEY = 'boothera:delete-confirm-session-muted:v1';

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

export const DELETE_CONFIRM_OPTIONS: ReadonlyArray<{
  id: DeleteConfirmChoice;
  label: string;
  hint: string;
}> = [
  { id: 'always', label: 'Always', hint: 'Ask every time before deleting photos' },
  { id: 'session', label: 'Next session', hint: 'Skip until you reopen this tab' },
  { id: '24h', label: 'In 24 hours', hint: 'Pause delete alerts for 1 day' },
  { id: '7d', label: 'In 7 days', hint: 'Pause delete alerts for 1 week' },
  { id: 'never', label: 'Never', hint: 'Turn off until re-enabled' },
];

/** Return whether a confirmation modal should appear before deleting photos. */
export function shouldPromptDeleteConfirm(
  policy: DeleteConfirmPolicy,
  sessionMuted: boolean,
  now = Date.now(),
): boolean {
  if (policy.mode === 'never') return false;
  if (policy.mode === 'until') return now >= policy.untilTs;
  return !sessionMuted;
}

/** Convert user frequency selection into persisted policy + session mute flag. */
export function buildDeleteConfirmPolicy(choice: DeleteConfirmChoice, now = Date.now()): DeleteConfirmState {
  if (choice === 'session') return { policy: { mode: 'always' }, sessionMuted: true };
  if (choice === '24h') return { policy: { mode: 'until', untilTs: now + DAY_MS }, sessionMuted: false };
  if (choice === '7d') return { policy: { mode: 'until', untilTs: now + 7 * DAY_MS }, sessionMuted: false };
  if (choice === 'never') return { policy: { mode: 'never' }, sessionMuted: false };
  return { policy: { mode: 'always' }, sessionMuted: false };
}

/** Derive compact status summary for the header guard menu. */
export function getDeleteConfirmStatus(
  policy: DeleteConfirmPolicy,
  sessionMuted: boolean,
  now = Date.now(),
): DeleteConfirmStatus {
  if (policy.mode === 'never') {
    return { active: false, activeChoice: 'never', label: 'Off (Never ask)' };
  }
  if (policy.mode === 'until' && now < policy.untilTs) {
    const remainingMs = policy.untilTs - now;
    if (remainingMs > 36 * HOUR_MS) {
      const days = Math.ceil(remainingMs / DAY_MS);
      return { active: false, activeChoice: '7d', label: `Snoozed (next in ${days}d)` };
    }
    const hours = Math.max(1, Math.ceil(remainingMs / HOUR_MS));
    return { active: false, activeChoice: '24h', label: `Snoozed (next in ${hours}h)` };
  }
  if (sessionMuted) {
    return { active: false, activeChoice: 'session', label: 'Muted this session' };
  }
  return { active: true, activeChoice: 'always', label: 'Always ask' };
}

/** Parse persisted JSON policy safely, defaulting to Always on malformed values. */
export function parseStoredDeletePolicy(raw: string | null): DeleteConfirmPolicy {
  if (!raw) return { mode: 'always' };
  try {
    const parsed = JSON.parse(raw) as Partial<DeleteConfirmPolicy> | null;
    if (!parsed || typeof parsed !== 'object') return { mode: 'always' };
    if (parsed.mode === 'never') return { mode: 'never' };
    if (parsed.mode === 'until' && typeof parsed.untilTs === 'number' && Number.isFinite(parsed.untilTs)) {
      return { mode: 'until', untilTs: parsed.untilTs };
    }
    return { mode: 'always' };
  } catch {
    return { mode: 'always' };
  }
}

export function readDeleteConfirmState(): DeleteConfirmState {
  try {
    const policy = parseStoredDeletePolicy(window.localStorage.getItem(DELETE_CONFIRM_LOCAL_KEY));
    const sessionMuted = window.sessionStorage.getItem(DELETE_CONFIRM_SESSION_KEY) === '1';
    return { policy, sessionMuted };
  } catch {
    return { policy: { mode: 'always' }, sessionMuted: false };
  }
}

export function writeDeleteConfirmState(policy: DeleteConfirmPolicy, sessionMuted: boolean): void {
  try {
    window.localStorage.setItem(DELETE_CONFIRM_LOCAL_KEY, JSON.stringify(policy));
    if (sessionMuted) window.sessionStorage.setItem(DELETE_CONFIRM_SESSION_KEY, '1');
    else window.sessionStorage.removeItem(DELETE_CONFIRM_SESSION_KEY);
  } catch {
    // Storage access may be restricted in private/sandboxed browsing.
  }
}
