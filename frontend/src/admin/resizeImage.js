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

// Returns a JPEG. Fails when the browser cannot read the file.
export async function resizeImage(file, max) {
  // "from-image" keeps phone photos the right way up
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const { width, height } = fitWithin(bitmap.width, bitmap.height, max);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  // JPEG has no transparency: without this it would turn black
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No image"))),
      "image/jpeg",
      0.85,
    );
  });
}
