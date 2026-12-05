import { t } from "@shared/i18n";
import type { RawMedia } from "./media.types";

export const API_ORIGIN = new URL(import.meta.env.VITE_API_BASE_URL as string).origin;

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export function mediaUrl(media: RawMedia): string {
  const path = media.url || `/api/v1/media/${media.id}`;
  return /^https?:\/\//.test(path) ? path : `${API_ORIGIN}${path}`;
}

export function validateImageFile(file: File): string | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) return t("common:media.unsupportedFormat");
  if (file.size > MAX_IMAGE_BYTES) return t("common:media.tooLarge");
  return null;
}
