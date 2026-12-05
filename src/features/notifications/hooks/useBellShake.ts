import { useEffect, useRef, useState } from "react";
import { useUnreadCount } from "./useNotifications";

const SHAKE_MS = 1000;

/** True for a moment whenever the unread count goes up (a push arrived or polling found a new notification). */
export function useBellShake(enabled: boolean): boolean {
  const { data } = useUnreadCount(enabled);
  const previous = useRef<number | undefined>(undefined);
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (!enabled || data === undefined) return;
    const before = previous.current;
    previous.current = data;
    if (before === undefined || data <= before) return;
    setShaking(false);
    const start = window.setTimeout(() => setShaking(true), 20);
    const stop = window.setTimeout(() => setShaking(false), SHAKE_MS + 20);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(stop);
    };
  }, [data, enabled]);

  return shaking;
}
