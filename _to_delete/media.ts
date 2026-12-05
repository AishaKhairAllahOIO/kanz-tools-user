import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import { t } from "@shared/i18n";

export const API_ORIGIN = new URL(import.meta.env.VITE_API_BASE_URL as string).origin;

export interface RawMedia {
  id: string;
  url?: string | null;
}

export interface UploadedMedia {
  id: string;
  url: string;
  mimeType?: string;
  fileSize?: string;
  width?: number;
  height?: number;
}

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export function mediaUrl(media: RawMedia): string {
  const path = media.url || `/api/v1/media/${media.id}`;
  return /^https?:\/\//.test(path) ? path : `${API_ORIGIN}${path}`;
}

export async function uploadImage(file: File): Promise<UploadedMedia> {
  const form = new FormData();
  form.append("file", file);
  const response = await axiosClient.post<ApiSuccess<UploadedMedia>>("/media", form, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60_000,
  });
  return unwrap(response);
}

export async function fetchPrivateImage(mediaId: string): Promise<string> {
  const response = await axiosClient.get<Blob>(`/media/${mediaId}`, { responseType: "blob" });
  return URL.createObjectURL(response.data);
}

export function validateImageFile(file: File): string | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) return t("common:media.unsupportedFormat");
  if (file.size > MAX_IMAGE_BYTES) return t("common:media.tooLarge");
  return null;
}
