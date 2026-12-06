import { NOTIFICATIONS_ENDPOINTS } from "../api/notifications.endpoints";
import { axiosClient } from "@shared/api/AxiosClient";

const env = import.meta.env;
const SW_URL = `${import.meta.env.BASE_URL}firebase-messaging-sw.js`;
const TOKEN_KEY = "kt.push.token";

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export type PushState = "unconfigured" | "unsupported" | "default" | "granted" | "denied";

export function pushState(): PushState {
  if (!firebaseConfig.apiKey || !firebaseConfig.appId || !env.VITE_FIREBASE_VAPID_KEY) return "unconfigured";
  if (typeof Notification === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window)) return "unsupported";
  return Notification.permission;
}

async function messagingFor() {
  const [{ initializeApp, getApps }, messaging] = await Promise.all([import("firebase/app"), import("firebase/messaging")]);
  if (!(await messaging.isSupported())) return null;
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  return { instance: messaging.getMessaging(app), messaging };
}

async function registerWorker() {
  const query = new URLSearchParams(firebaseConfig as Record<string, string>).toString();
  return navigator.serviceWorker.register(`${SW_URL}?${query}`);
}

/** Gets (or renews) this browser's FCM token and registers it for the signed-in user. */
export async function syncPushToken(): Promise<void> {
  if (pushState() !== "granted") return;
  const ready = await messagingFor();
  if (!ready) return;
  const registration = await registerWorker();
  const token = await ready.messaging.getToken(ready.instance, {
    vapidKey: env.VITE_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration,
  });
  if (!token) return;
  await axiosClient.post(NOTIFICATIONS_ENDPOINTS.deviceTokens, { token });
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* storage unavailable: the token is simply re-sent next time */
  }
}

/** Unregisters this browser's token for the signed-in user (call before logging out, while the session is still valid). */
export async function removePushToken(): Promise<void> {
  let token: string | null;
  try {
    token = localStorage.getItem(TOKEN_KEY);
  } catch {
    return;
  }
  if (!token) return;
  try {
    await axiosClient.delete(NOTIFICATIONS_ENDPOINTS.deviceTokens, { data: { token } });
  } catch {
    /* best effort: logging out must never fail because of this */
  }
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

/** Asks for browser permission (must be called from a click) and registers the token. */
export async function enablePush(): Promise<PushState> {
  if (pushState() === "unconfigured" || pushState() === "unsupported") return pushState();
  await Notification.requestPermission();
  await syncPushToken();
  return pushState();
}

/** Calls `onMessage` when a push arrives while the app is open (the browser shows nothing in that case). */
export async function listenForeground(onMessage: () => void): Promise<() => void> {
  if (pushState() !== "granted") return () => undefined;
  const ready = await messagingFor();
  if (!ready) return () => undefined;
  return ready.messaging.onMessage(ready.instance, onMessage);
}
