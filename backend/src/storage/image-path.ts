import { randomUUID } from 'node:crypto';
import { IMAGE_EXTENSIONS, type ImageType } from './image-types.js';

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
