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
