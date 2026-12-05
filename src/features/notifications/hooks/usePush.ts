import { notificationsKeys } from "../api/notifications.keys";
import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { enablePush, listenForeground, pushState, syncPushToken, type PushState } from "../push/pushClient";

/** Keeps the FCM token registered for the signed-in user and refreshes notifications when a push arrives. */
export function usePushSync(enabled: boolean) {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!enabled || pushState() !== "granted") return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    void syncPushToken().catch(() => undefined);
    void listenForeground(() => void queryClient.invalidateQueries({ queryKey: notificationsKeys.all })).then((unsubscribe) => {
      if (cancelled) unsubscribe();
      else stop = unsubscribe;
    }).catch(() => undefined);
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [enabled, queryClient]);
}

export function usePushPermission() {
  const [state, setState] = useState<PushState>(pushState);
  const [busy, setBusy] = useState(false);
  const enable = useCallback(async () => {
    setBusy(true);
    try {
      setState(await enablePush());
    } catch {
      setState(pushState());
    } finally {
      setBusy(false);
    }
  }, []);
  return { state, busy, enable };
}
