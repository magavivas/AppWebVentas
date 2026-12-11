// Photos are made smaller in the browser before uploading them.

export const PRODUCT_PHOTO_SIZE = 1600;
// The banner covers the whole screen
export const BANNER_PHOTO_SIZE = 2400;

export const UNREADABLE_PHOTO =
  "no se pudo leer. Probá con una foto JPG o PNG (en iPhone: Ajustes > Cámara > Formatos > Más compatible).";

// Size that fits within `max` on the long side. Never enlarges.
export function fitWithin(width, height, max) {
  const scale = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

// "from-image" keeps phone photos the right way up
const decode = (file) =>
  createImageBitmap(file, { imageOrientation: "from-image" });

// Fails when the browser cannot read the file
export async function photoSize(file) {
  const bitmap = await decode(file);
  const size = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return size;
}

// Returns a JPEG of the whole picture, or of the `crop` rectangle of it.
// Fails when the browser cannot read the file.
export async function resizeImage(file, max, crop) {
  const bitmap = await decode(file);
  const area = crop ?? {
    x: 0,
    y: 0,
    width: bitmap.width,
    height: bitmap.height,
  };
  const { width, height } = fitWithin(area.width, area.height, max);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  // JPEG has no transparency: without this it would turn black
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.drawImage(
    bitmap,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    width,
    height,
  );
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No image"))),
      "image/jpeg",
      0.85,
    );
  });
}
