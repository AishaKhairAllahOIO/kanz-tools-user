import { USE_MOCK } from "@app/config/app.config";
import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import type { UploadedMedia } from "./media.types";
import { MOCK_MEDIA_PREFIX } from "@mock/mediaPrefix";

export async function uploadImage(file: File): Promise<UploadedMedia> {
  if (USE_MOCK) return { id: `${MOCK_MEDIA_PREFIX}upload-${Date.now()}`, url: URL.createObjectURL(file) };
  const form = new FormData();
  form.append("file", file);
  const response = await axiosClient.post<ApiSuccess<UploadedMedia>>("/media", form, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60_000,
  });
  return unwrap(response);
}

export async function fetchPrivateImage(mediaId: string): Promise<string> {
  // Mock mode: ids like "mock-photo:drill" point at images bundled with the app.
  // The photos are imported on demand, so a production build never loads them.
  if (USE_MOCK && mediaId.startsWith(MOCK_MEDIA_PREFIX)) return (await import("@mock/photos")).mockPhotoUrl(mediaId) ?? "";
  const response = await axiosClient.get<Blob>(`/media/${mediaId}`, { responseType: "blob" });
  return URL.createObjectURL(response.data);
}
