import { useCallback, useState } from 'react';
import {
  buildDeleteConfirmPolicy,
  getDeleteConfirmStatus,
  readDeleteConfirmState,
  shouldPromptDeleteConfirm,
  writeDeleteConfirmState,
  type DeleteConfirmChoice,
  type DeleteConfirmRequest,
  type DeleteConfirmState,
} from '../engine/deleteConfirmPolicy';

/** Manage destructive photo clear confirmation dialogs and snooze schedules. */
export function useDeleteConfirm() {
  const [state, setState] = useState<DeleteConfirmState>(() => readDeleteConfirmState());
  const [pendingRequest, setPendingRequest] = useState<DeleteConfirmRequest | null>(null);

  const setPolicyChoice = useCallback((choice: DeleteConfirmChoice) => {
    const next = buildDeleteConfirmPolicy(choice, Date.now());
    writeDeleteConfirmState(next.policy, next.sessionMuted);
    setState(next);
  }, []);

  const requestDelete = useCallback(
    (req: DeleteConfirmRequest) => {
      if (!shouldPromptDeleteConfirm(state.policy, state.sessionMuted, Date.now())) {
        req.onConfirm();
        return;
      }
      setPendingRequest(req);
    },
    [state.policy, state.sessionMuted],
  );

  const confirmDelete = useCallback(
    (choice: DeleteConfirmChoice) => {
      if (choice !== 'always') setPolicyChoice(choice);
      const target = pendingRequest;
      setPendingRequest(null);
      target?.onConfirm();
    },
    [pendingRequest, setPolicyChoice],
  );

  const cancelDelete = useCallback(() => {
    setPendingRequest(null);
  }, []);

  const status = getDeleteConfirmStatus(state.policy, state.sessionMuted);

  return {
    pendingRequest,
    status,
    requestDelete,
    confirmDelete,
    cancelDelete,
    setPolicyChoice,
  };
}
