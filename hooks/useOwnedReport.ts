// hooks/useOwnedReport.ts
import { useEffect, useState } from 'react';
import { doc, onSnapshot, type DocumentData } from 'firebase/firestore';
import { auth, db } from '../lib/firebaseClient';

export type OwnedReportState<T> =
  | { status: 'loading'; data: null; error: null }
  | { status: 'unauthenticated'; data: null; error: string }
  | { status: 'forbidden'; data: null; error: string }
  | { status: 'not-found'; data: null; error: string }
  | { status: 'ready'; data: T; error: null };

export function useOwnedReport<T extends DocumentData & { userId?: string }>(
  reportId: string | undefined
): OwnedReportState<T> {
  const [state, setState] = useState<OwnedReportState<T>>({
    status: 'loading',
    data: null,
    error: null,
  });

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setState({
        status: 'unauthenticated',
        data: null,
        error: 'Please sign in to view this report.',
      });
      return;
    }

    if (!reportId) {
      setState({
        status: 'not-found',
        data: null,
        error: 'Missing report ID.',
      });
      return;
    }

    setState({ status: 'loading', data: null, error: null });

    const ref = doc(db, 'reports', reportId);
    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          setState({
            status: 'not-found',
            data: null,
            error: 'Report not found.',
          });
          return;
        }

        const data = { id: snap.id, ...snap.data() } as unknown as T;
        const activeUid = auth.currentUser?.uid;
        if (!activeUid || data.userId !== activeUid) {
          setState({
            status: 'forbidden',
            data: null,
            error: 'You do not have permission to access this report.',
          });
          return;
        }

        setState({ status: 'ready', data, error: null });
      },
      (err) => {
        const denied = err.code === 'permission-denied';
        setState({
          status: denied ? 'forbidden' : 'not-found',
          data: null,
          error: denied
            ? 'You do not have permission to access this report.'
            : 'Unable to load this report.',
        });
      }
    );

    return unsubscribe;
  }, [reportId]);

  return state;
}
