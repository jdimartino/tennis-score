import { useEffect, useState } from 'react';
import { onDisconnect, onValue, ref, remove, set } from 'firebase/database';
import { rtdb } from '../firebase/config';

function createSessionId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * useViewerPresence(jornadaId, enabled) — tracks concurrent viewers of a
 * jornada via Realtime Database presence. onDisconnect() handles abrupt tab
 * closes and mobile disconnects server-side.
 */
export function useViewerPresence(jornadaId, enabled = true) {
  const [sessionId] = useState(createSessionId);
  const [snapshot, setSnapshot] = useState({ id: null, count: 0, ready: false });

  useEffect(() => {
    if (!jornadaId || !enabled) return undefined;

    const presenceRef = ref(rtdb, `presence/${jornadaId}/${sessionId}`);
    const countRef = ref(rtdb, `presence/${jornadaId}`);
    const connectedRef = ref(rtdb, '.info/connected');
    let disconnectOp = null;

    const unsubConnected = onValue(connectedRef, (snap) => {
      if (snap.val() === true) {
        disconnectOp = onDisconnect(presenceRef);
        disconnectOp.remove().catch(() => {});
        set(presenceRef, true).catch(() => {});
      }
    });

    const unsubCount = onValue(
      countRef,
      (snap) => {
        setSnapshot({
          id: jornadaId,
          count: snap.exists() ? Object.keys(snap.val()).length : 0,
          ready: true,
        });
      },
      () => { setSnapshot({ id: jornadaId, count: 0, ready: true }); }
    );

    return () => {
      unsubConnected();
      unsubCount();
      if (disconnectOp) disconnectOp.cancel().catch(() => {});
      remove(presenceRef).catch(() => {});
    };
  }, [jornadaId, enabled, sessionId]);

  const isCurrent = enabled && snapshot.id === jornadaId;
  return {
    viewerCount: isCurrent ? snapshot.count : 0,
    loading: enabled ? !isCurrent || !snapshot.ready : false,
  };
}
