import { USE_MOCK } from "@app/config/app.config";
import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import type { UploadedMedia } from "./media.types";
import { MOCK_MEDIA_PREFIX, mockPhotoUrl } from "@mock/photos";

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
  if (mediaId.startsWith(MOCK_MEDIA_PREFIX)) return mockPhotoUrl(mediaId) ?? "";
  const response = await axiosClient.get<Blob>(`/media/${mediaId}`, { responseType: "blob" });
  return URL.createObjectURL(response.data);
}
