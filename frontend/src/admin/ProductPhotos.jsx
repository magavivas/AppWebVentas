import { useState } from "react";
import { api } from "./api";
import { imagesPayload, moveItem } from "./photoRules";
import { PRODUCT_PHOTO_SIZE, resizeImage } from "./resizeImage";
import { uploadPhoto } from "./uploadPhoto";

const UNREADABLE =
  "no se pudo leer. Probá con una foto JPG o PNG (en iPhone: Ajustes > Cámara > Formatos > Más compatible).";

function Photo({ image, index, total, isBusy, onMove, onPrimary, onDescribe, onDelete }) {
  const [text, setText] = useState(image.altText);
  const [isConfirming, setIsConfirming] = useState(false);
  const number = index + 1;

  return (
    <li className="admin-photo">
      <div className="admin-photo__picture">
        <img src={image.url} alt={image.altText || `Foto ${number}`} />
        {image.isPrimary && <span>Principal</span>}
      </div>

      <div className="admin-arrows">
        <button
          type="button"
          aria-label={`Mover antes la foto ${number}`}
          disabled={isBusy || index === 0}
          onClick={() => onMove(index, -1)}
        >
          ←
        </button>
        <button
          type="button"
          aria-label={`Mover después la foto ${number}`}
          disabled={isBusy || index === total - 1}
          onClick={() => onMove(index, 1)}
        >
          →
        </button>
      </div>

      <input
        aria-label={`Descripción de la foto ${number}`}
        placeholder="Descripción"
        maxLength={200}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && event.target.blur()}
        onBlur={() => {
          if (text.trim() !== image.altText) onDescribe(image.id, text.trim());
        }}
      />

      {isConfirming ? (
        <div className="admin-actions">
          <span>¿Borrar?</span>
          <button
            className="text-button admin-danger"
            type="button"
            disabled={isBusy}
            onClick={() => onDelete(image.id)}
          >
            Sí
          </button>
          <button
            className="text-button"
            type="button"
            onClick={() => setIsConfirming(false)}
          >
            No
          </button>
        </div>
      ) : (
        <div className="admin-actions">
          {!image.isPrimary && (
            <button
              className="text-button"
              type="button"
              disabled={isBusy}
              onClick={() => onPrimary(image.id)}
            >
              Hacer principal
            </button>
          )}
          <button
            className="text-button admin-danger"
            type="button"
            aria-label={`Borrar la foto ${number}`}
            onClick={() => setIsConfirming(true)}
          >
            Borrar
          </button>
        </div>
      )}
    </li>
  );
}

function ProductPhotos({ productId, initialImages }) {
  const [images, setImages] = useState(initialImages);
  const [errors, setErrors] = useState([]);
  const [progress, setProgress] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  async function refresh() {
    const product = await api.get(`/admin/products/${productId}`);
    setImages(product.images);
  }

  // Changes to the photos already uploaded
  async function save(change) {
    setIsBusy(true);
    setErrors([]);
    try {
      await change();
    } catch (failure) {
      setErrors([failure.message]);
    }
    await refresh().catch(() => {});
    setIsBusy(false);
  }

  const patch = (list, changes) =>
    save(() =>
      api.patch(
        `/products/${productId}/images`,
        imagesPayload(list, changes),
      ),
    );

  async function upload(event) {
    const files = [...event.target.files];
    // Lets the same file be chosen again
    event.target.value = "";
    if (files.length === 0) return;

    setIsBusy(true);
    setErrors([]);
    const failed = [];
    // One at a time: kinder to a phone connection, and keeps their order
    for (const [index, file] of files.entries()) {
      setProgress(`Subiendo ${index + 1} de ${files.length}…`);
      let photo;
      try {
        photo = await resizeImage(file, PRODUCT_PHOTO_SIZE);
      } catch {
        failed.push(`${file.name}: ${UNREADABLE}`);
        continue;
      }
      try {
        const path = await uploadPhoto(photo, { productId });
        const product = await api.post(`/products/${productId}/images`, {
          path,
        });
        setImages(product.images);
      } catch (failure) {
        failed.push(`${file.name}: ${failure.message}`);
      }
    }
    setErrors(failed);
    setProgress("");
    setIsBusy(false);
  }

  return (
    <section className="admin-photos" aria-label="Fotos">
      <h2>Fotos</h2>
      <p>Se guardan solas. La principal es la que se ve en el catálogo.</p>

      {images.length > 0 && (
        <ul>
          {images.map((image, index) => (
            <Photo
              key={image.id}
              image={image}
              index={index}
              total={images.length}
              isBusy={isBusy}
              onMove={(from, offset) => patch(moveItem(images, from, offset))}
              onPrimary={(primaryId) => patch(images, { primaryId })}
              onDescribe={(id, value) =>
                patch(images, { altText: { id, value } })
              }
              onDelete={(id) =>
                save(() => api.delete(`/storage/images/${id}`))
              }
            />
          ))}
        </ul>
      )}

      {errors.map((error) => (
        <p className="admin-error" role="alert" key={error}>
          {error}
        </p>
      ))}

      <label className="button button--outline admin-upload">
        {progress || "Agregar fotos"}
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={isBusy}
          onChange={upload}
        />
      </label>
    </section>
  );
}

export default ProductPhotos;
