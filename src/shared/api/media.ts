import { axiosClient, unwrap } from "./axiosClient";
import type { ApiSuccess } from "./api.types";

/** Server origin (the API base URL without `/api/v1`): the backend returns media URLs as `/api/v1/media/:id`. */
const API_ORIGIN = new URL(import.meta.env.VITE_API_BASE_URL as string).origin;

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

/** Absolute URL of a stored image (public once its unit is listed; otherwise only its owner can read it). */
export function mediaUrl(media: RawMedia): string {
  const path = media.url || `/api/v1/media/${media.id}`;
  return /^https?:\/\//.test(path) ? path : `${API_ORIGIN}${path}`;
}

export function mediaUrlById(mediaId: string): string {
  return mediaUrl({ id: mediaId });
}

/** POST /media (multipart, field `file`): JPEG/PNG/WebP up to 10 MB, stored once as WebP. */
export async function uploadImage(file: File): Promise<UploadedMedia> {
  const form = new FormData();
  form.append("file", file);
  const response = await axiosClient.post<ApiSuccess<UploadedMedia>>("/media", form, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60_000,
  });
  return unwrap(response);
}

/** Private images (own pending uploads) need the bearer token, which <img src> cannot send: fetch as a blob. */
export async function fetchPrivateImage(mediaId: string): Promise<string> {
  const response = await axiosClient.get<Blob>(`/media/${mediaId}`, { responseType: "blob" });
  return URL.createObjectURL(response.data);
}

export function validateImageFile(file: File): string | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) return "الصيغ المدعومة: JPEG أو PNG أو WebP.";
  if (file.size > MAX_IMAGE_BYTES) return "حجم الصورة يجب ألا يتجاوز 10 ميغابايت.";
  return null;
}
