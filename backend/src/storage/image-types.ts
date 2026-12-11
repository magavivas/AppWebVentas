// Formats accepted by the bucket, with the extension used for the file name
export const IMAGE_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const;

export type ImageType = keyof typeof IMAGE_EXTENSIONS;

export const IMAGE_TYPES = Object.keys(IMAGE_EXTENSIONS) as ImageType[];
