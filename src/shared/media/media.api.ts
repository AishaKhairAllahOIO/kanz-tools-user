import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import type { UploadedMedia } from "./media.types";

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
