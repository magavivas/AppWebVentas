// Framing a product photo: which rectangle of it is kept.

// Width by height of the picture on the product page
export const FRAME_RATIO = 4 / 5;
export const MAX_ZOOM = 3;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// `view` is the zoom (1 fills the frame) and the point of the image at its
// center. The rectangle never leaves the image.
export function cropRect(image, view) {
  const width = Math.min(image.width, image.height * FRAME_RATIO) / view.zoom;
  const height = width / FRAME_RATIO;

  return {
    x: clamp(view.x - width / 2, 0, image.width - width),
    y: clamp(view.y - height / 2, 0, image.height - height),
    width,
    height,
  };
}

export const initialView = (image) => ({
  zoom: 1,
  x: image.width / 2,
  y: image.height / 2,
});

// Moves the center, stopping at the edges so that moving back responds at once
export function moveView(image, view, dx, dy) {
  const rect = cropRect(image, { ...view, x: view.x + dx, y: view.y + dy });

  return {
    zoom: view.zoom,
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
  };
}
