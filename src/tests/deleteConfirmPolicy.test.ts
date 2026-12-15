import { describe, expect, it } from 'vitest';
import {
  buildDeleteConfirmPolicy,
  getDeleteConfirmStatus,
  parseStoredDeletePolicy,
  shouldPromptDeleteConfirm,
} from '../engine/deleteConfirmPolicy';

describe('deleteConfirmPolicy', () => {
  const NOW = 1_700_000_000_000;

  it('controls delete prompting and status across always, session, 24h, 7d, and never', () => {
    const always = buildDeleteConfirmPolicy('always', NOW);
    expect(shouldPromptDeleteConfirm(always.policy, always.sessionMuted, NOW)).toBe(true);
    expect(getDeleteConfirmStatus(always.policy, always.sessionMuted, NOW)).toEqual({
      active: true,
      activeChoice: 'always',
      label: 'Always ask',
    });

    const session = buildDeleteConfirmPolicy('session', NOW);
    expect(shouldPromptDeleteConfirm(session.policy, session.sessionMuted, NOW)).toBe(false);
    expect(getDeleteConfirmStatus(session.policy, session.sessionMuted, NOW)).toEqual({
      active: false,
      activeChoice: 'session',
      label: 'Muted this session',
    });

    const snooze24 = buildDeleteConfirmPolicy('24h', NOW);
    expect(shouldPromptDeleteConfirm(snooze24.policy, snooze24.sessionMuted, NOW + 1000)).toBe(false);
    expect(getDeleteConfirmStatus(snooze24.policy, snooze24.sessionMuted, NOW + 1000)).toEqual({
      active: false,
      activeChoice: '24h',
      label: 'Snoozed (next in 24h)',
    });
    expect(shouldPromptDeleteConfirm(snooze24.policy, snooze24.sessionMuted, NOW + 86_400_000)).toBe(true);
    expect(getDeleteConfirmStatus(snooze24.policy, snooze24.sessionMuted, NOW + 86_400_000)).toEqual({
      active: true,
      activeChoice: 'always',
      label: 'Always ask',
    });

    const snooze7d = buildDeleteConfirmPolicy('7d', NOW);
    expect(shouldPromptDeleteConfirm(snooze7d.policy, snooze7d.sessionMuted, NOW + 86_400_000)).toBe(false);
    expect(getDeleteConfirmStatus(snooze7d.policy, snooze7d.sessionMuted, NOW + 86_400_000)).toEqual({
      active: false,
      activeChoice: '7d',
      label: 'Snoozed (next in 6d)',
    });

    const never = buildDeleteConfirmPolicy('never', NOW);
    expect(shouldPromptDeleteConfirm(never.policy, never.sessionMuted, NOW + 999_999_999)).toBe(false);
    expect(getDeleteConfirmStatus(never.policy, never.sessionMuted, NOW)).toEqual({
      active: false,
      activeChoice: 'never',
      label: 'Off (Never ask)',
    });
  });

  it('safely parses stored policies and falls back to always on malformed values', () => {
    expect(parseStoredDeletePolicy(null)).toEqual({ mode: 'always' });
    expect(parseStoredDeletePolicy('{bad json')).toEqual({ mode: 'always' });
    expect(parseStoredDeletePolicy(JSON.stringify({ mode: 'unknown' }))).toEqual({ mode: 'always' });
    expect(parseStoredDeletePolicy(JSON.stringify({ mode: 'until', untilTs: 'nope' }))).toEqual({ mode: 'always' });
    expect(parseStoredDeletePolicy(JSON.stringify({ mode: 'never' }))).toEqual({ mode: 'never' });
    expect(parseStoredDeletePolicy(JSON.stringify({ mode: 'until', untilTs: 12345 }))).toEqual({
      mode: 'until',
      untilTs: 12345,
    });
  });
});
