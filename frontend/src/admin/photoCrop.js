// Framing a photo: which rectangle of it is kept.

// Width by height of the picture on the product page
export const FRAME_RATIO = 4 / 5;
export const MAX_ZOOM = 3;

// What each kind of photo is framed for. `places` are the other shapes in which
// the store shows the same photo: they are cut from the middle of the frame.
export const PRODUCT_FRAME = {
  title: "Encuadrar la foto",
  hint: "Las líneas punteadas marcan lo que se ve en el listado.",
  ratio: FRAME_RATIO,
  places: [
    { label: "En el listado", ratio: 1, onFrame: true },
    { label: "Al abrir el producto", ratio: FRAME_RATIO },
  ],
};

// The banner is framed twice, once for each screen it is shown on
export const BANNER_FRAMES = {
  desktop: {
    title: "Encuadrar para computadora",
    hint: "Así se ve la portada en una pantalla ancha.",
    skipLabel: "Cancelar",
    ratio: 16 / 9,
    places: [],
  },
  mobile: {
    title: "Encuadrar para celular",
    hint: "Así se ve la portada en un celular, que es una pantalla alta.",
    skipLabel: "Usar el mismo encuadre de computadora",
    ratio: 3 / 5,
    places: [],
  },
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// `view` is the zoom (1 fills the frame) and the point of the image at its
// center. The rectangle never leaves the image.
export function cropRect(image, view, ratio = FRAME_RATIO) {
  const width = Math.min(image.width, image.height * ratio) / view.zoom;
  const height = width / ratio;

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
export function moveView(image, view, dx, dy, ratio = FRAME_RATIO) {
  const rect = cropRect(image, { ...view, x: view.x + dx, y: view.y + dy }, ratio);

  return {
    zoom: view.zoom,
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
  };
}

// The part of `rect` that a place of another shape shows: the biggest one with
// that `ratio`, centered.
export function centeredPart(rect, ratio) {
  const width = Math.min(rect.width, rect.height * ratio);
  const height = width / ratio;

  return {
    x: rect.x + (rect.width - width) / 2,
    y: rect.y + (rect.height - height) / 2,
    width,
    height,
  };
}
