
export interface UploadedFile {
  file: File;
  previewUrl: string;
  base64: string;
}

export interface StyleImage {
  id: string;
  url: string;
  alt: string;
}

export interface GenerationResult {
  images: string[];
  text: string | null;
}
