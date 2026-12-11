import { randomUUID } from 'node:crypto';
import { IMAGE_EXTENSIONS, type ImageType } from './image-types.js';

const BANNER_FOLDER = 'home/';

const FILE_NAME = new RegExp(
  `^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\\.(${Object.values(IMAGE_EXTENSIONS).join('|')})$`,
);

// Each product has its own folder, and every upload gets a new name
export function productFolder(productId: string) {
  return `products/${productId.toLowerCase()}`;
}

export function newProductImagePath(productId: string, type: ImageType) {
  return `${productFolder(productId)}/${randomUUID()}.${IMAGE_EXTENSIONS[type]}`;
}

export function isProductImagePath(path: string, productId: string) {
  const folder = `${productFolder(productId)}/`;
  return path.startsWith(folder) && FILE_NAME.test(path.slice(folder.length));
}

export function newBannerImagePath(type: ImageType) {
  return `${BANNER_FOLDER}${randomUUID()}.${IMAGE_EXTENSIONS[type]}`;
}

export function isBannerImagePath(path: string) {
  return (
    path.startsWith(BANNER_FOLDER) &&
    FILE_NAME.test(path.slice(BANNER_FOLDER.length))
  );
}
