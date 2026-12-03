import { useSyncExternalStore } from "react";

/** The backend has no avatar field, so the picture lives in this browser's localStorage, per user. */
const keyOf = (userId: string) => `kanz.avatar.${userId}`;
const EVENT = "kanz:avatar-changed";

export function readAvatar(userId: string): string | null {
  try {
    return window.localStorage.getItem(keyOf(userId));
  } catch {
    return null;
  }
}

/** Returns false when the browser refuses to store it (quota, private mode). */
export function saveAvatar(userId: string, dataUrl: string | null): boolean {
  try {
    if (dataUrl) window.localStorage.setItem(keyOf(userId), dataUrl);
    else window.localStorage.removeItem(keyOf(userId));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}

export function useAvatar(userId: string): string | null {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener(EVENT, notify);
      window.addEventListener("storage", notify);
      return () => {
        window.removeEventListener(EVENT, notify);
        window.removeEventListener("storage", notify);
      };
    },
    () => readAvatar(userId),
    () => null,
  );
}

const SIZE = 256;

/** Centre-crops the picked image to a 256×256 JPEG so it stays small enough for localStorage. */
export async function imageFileToAvatar(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}
