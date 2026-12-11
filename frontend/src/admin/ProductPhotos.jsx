import { useState } from "react";
import { api } from "./api";
import CropPhoto from "./CropPhoto";
import { imagesPayload, moveItem } from "./photoRules";
import { PRODUCT_FRAME } from "./photoCrop";
import {
  photoSize,
  PRODUCT_PHOTO_SIZE,
  resizeImage,
  UNREADABLE_PHOTO,
} from "./resizeImage";
import { uploadPhoto } from "./uploadPhoto";
import UploadProgress from "./UploadProgress";

function Photo({
  image,
  index,
  total,
  isBusy,
  onMove,
  onPrimary,
  onDescribe,
  onReplace,
  onDelete,
}) {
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
        aria-label={`Qué se ve en la foto ${number}`}
        placeholder="Qué se ve en la foto (opcional)"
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
          <span>¿Borrar la foto {number}?</span>
          <button
            className="admin-btn admin-btn--danger-solid admin-btn--small"
            type="button"
            disabled={isBusy}
            onClick={() => onDelete(image.id)}
          >
            Sí, borrar
          </button>
          <button
            className="admin-btn admin-btn--secondary admin-btn--small"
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
              className="admin-btn admin-btn--quiet admin-btn--small"
              type="button"
              disabled={isBusy}
              onClick={() => onPrimary(image.id)}
            >
              Hacer principal
            </button>
          )}
          <label
            className="admin-btn admin-btn--secondary admin-btn--small admin-upload"
            aria-disabled={isBusy}
          >
            Cambiar foto {number}
            <input
              type="file"
              accept="image/*"
              disabled={isBusy}
              onChange={(event) => {
                const [file] = event.target.files;
                // Lets the same file be chosen again
                event.target.value = "";
                if (file) onReplace(image, file);
              }}
            />
          </label>
          <button
            className="admin-btn admin-btn--danger admin-btn--small"
            type="button"
            onClick={() => setIsConfirming(true)}
          >
            Borrar foto {number}
          </button>
        </div>
      )}
    </li>
  );
}

// The list of photos belongs to the form, which also shows them in its preview
function ProductPhotos({ productId, images, onImages }) {
  const [errors, setErrors] = useState([]);
  // The photo being uploaded: { number, total, fraction }
  const [progress, setProgress] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  // The photo waiting to be framed: { file, size, number, total, done }
  const [framing, setFraming] = useState(null);

  // Shows the frame and waits: the chosen rectangle, or null to leave it out
  const frame = (photo) =>
    new Promise((resolve) => {
      setFraming({
        ...photo,
        done(crop) {
          setFraming(null);
          resolve(crop);
        },
      });
    });

  async function refresh() {
    const product = await api.get(`/admin/products/${productId}`);
    onImages(product.images);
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

  // Puts a new picture where an old one was, keeping its text and its place
  async function replace(old, file) {
    setIsBusy(true);
    setErrors([]);
    const report = (fraction) => setProgress({ number: 1, total: 1, fraction });
    try {
      let photo;
      try {
        const size = await photoSize(file);
        const crop = await frame({ file, size, number: 1, total: 1 });
        if (!crop) return;
        report(0);
        photo = await resizeImage(file, PRODUCT_PHOTO_SIZE, crop);
      } catch {
        setErrors([`${file.name}: ${UNREADABLE_PHOTO}`]);
        return;
      }
      const path = await uploadPhoto(photo, { productId }, (sent) =>
        report(sent * 0.9),
      );
      report(0.95);
      const { images: added } = await api.post(`/products/${productId}/images`, {
        path,
        ...(old.altText && { altText: old.altText }),
      });
      const fresh = added.find(({ id }) => !images.some((one) => one.id === id));
      // The new one takes the old one's place; the old one goes last, then out
      const list = [
        ...images.map((one) => (one.id === old.id ? fresh : one)),
        old,
      ];
      await api.patch(
        `/products/${productId}/images`,
        imagesPayload(list, { primaryId: old.isPrimary ? fresh.id : undefined }),
      );
      await api.delete(`/storage/images/${old.id}`);
    } catch (failure) {
      setErrors([failure.message]);
    } finally {
      await refresh().catch(() => {});
      setProgress(null);
      setIsBusy(false);
    }
  }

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
      const number = index + 1;
      const total = files.length;
      // Share of the whole batch, counting the photos already done
      const report = (fraction) => setProgress({ number, total, fraction });
      let photo;
      try {
        const size = await photoSize(file);
        const crop = await frame({ file, size, number, total });
        if (!crop) continue;
        report(0);
        photo = await resizeImage(file, PRODUCT_PHOTO_SIZE, crop);
      } catch {
        failed.push(`${file.name}: ${UNREADABLE_PHOTO}`);
        continue;
      }
      try {
        // The last part is registering the photo
        const path = await uploadPhoto(photo, { productId }, (sent) =>
          report(sent * 0.9),
        );
        report(0.95);
        const product = await api.post(`/products/${productId}/images`, {
          path,
        });
        onImages(product.images);
      } catch (failure) {
        failed.push(`${file.name}: ${failure.message}`);
      }
    }
    setErrors(failed);
    setProgress(null);
    setIsBusy(false);
  }

  return (
    <section className="admin-photos" aria-label="Fotos">
      <p>
        Se guardan solas. La principal es la que se ve en el catálogo. El texto
        de cada foto es opcional: sirve para quien no puede verla.
      </p>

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
              onReplace={replace}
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

      <label className="admin-btn admin-btn--secondary admin-upload">
        Agregar fotos
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={isBusy}
          onChange={upload}
        />
      </label>

      {progress && (
        <UploadProgress
          label={`Subiendo foto ${progress.number} de ${progress.total}`}
          fraction={(progress.number - 1 + progress.fraction) / progress.total}
        />
      )}

      {framing && (
        <CropPhoto key={framing.number} {...framing} frame={PRODUCT_FRAME} />
      )}
    </section>
  );
}

export default ProductPhotos;
