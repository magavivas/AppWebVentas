import { useEffect, useState } from "react";
import { api } from "./api";
import BannerPreview from "./BannerPreview";
import { readBanner, targetOptions } from "./bannerRules";
import CropPhoto from "./CropPhoto";
import LoadError from "./LoadError";
import { BANNER_FRAMES } from "./photoCrop";
import {
  BANNER_PHOTO_SIZE,
  photoSize,
  resizeImage,
  UNREADABLE_PHOTO,
} from "./resizeImage";
import { uploadPhoto } from "./uploadPhoto";
import Toast from "./Toast";
import UploadProgress from "./UploadProgress";
import useResource from "./useResource";

// What the administrator may have changed in each of the two pictures:
// undefined keeps the saved one, null removes it, { blob, url } replaces it
function useFreed(item) {
  useEffect(() => {
    if (!item?.url) return;
    return () => URL.revokeObjectURL(item.url);
  }, [item]);
}

function BannerForm({ banner, categories }) {
  const [values, setValues] = useState({
    title: banner.title,
    linkText: banner.linkText,
    linkTarget: banner.linkTarget,
  });
  const [saved, setSaved] = useState({
    desktop: banner.imageUrl,
    mobile: banner.mobileImageUrl,
  });
  const [pending, setPending] = useState({});
  // The photo chosen in this visit, to frame it again without choosing it
  const [source, setSource] = useState(null);
  const [error, setError] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  // The photo waiting to be framed, and how much of the upload is done
  const [framing, setFraming] = useState(null);
  const [progress, setProgress] = useState(null);

  // Frees the previews once they are no longer shown
  useFreed(pending.desktop);
  useFreed(pending.mobile);

  const shown = (kind) =>
    pending[kind] === undefined ? saved[kind] : (pending[kind]?.url ?? null);
  const desktopImage = shown("desktop");
  const mobileImage = shown("mobile");

  const field = (name) => ({
    value: values[name],
    onChange: (event) => {
      setValues({ ...values, [name]: event.target.value });
      setIsSaved(false);
    },
  });

  // Shows the frame of one screen and waits: the chosen rectangle, or null
  const frame = (file, size, kind, number = 1, total = 1) =>
    new Promise((resolve) => {
      setFraming({
        file,
        size,
        kind,
        number,
        total,
        done(chosen) {
          setFraming(null);
          resolve(chosen);
        },
      });
    });

  async function cut(file, size, kind, crop) {
    const blob = await resizeImage(file, BANNER_PHOTO_SIZE, crop);
    return { blob, url: URL.createObjectURL(blob) };
  }

  async function choose(event) {
    const [file] = event.target.files;
    // Lets the same file be chosen again
    event.target.value = "";
    if (!file) return;

    setError("");
    setIsSaved(false);
    setIsBusy(true);
    try {
      const size = await photoSize(file);
      const desktop = await frame(file, size, "desktop", 1, 2);
      if (desktop) {
        // Leaving the phone out keeps the frame of the computer for it
        const mobile = await frame(file, size, "mobile", 2, 2);
        setSource({ file, size });
        setPending({
          desktop: await cut(file, size, "desktop", desktop),
          mobile: mobile ? await cut(file, size, "mobile", mobile) : null,
        });
      }
    } catch {
      setError(`${file.name}: ${UNREADABLE_PHOTO}`);
    }
    setIsBusy(false);
  }

  // Frames one of the two again, from the photo chosen in this visit
  async function reframe(kind) {
    setError("");
    setIsBusy(true);
    try {
      const crop = await frame(source.file, source.size, kind);
      if (crop) {
        const item = await cut(source.file, source.size, kind, crop);
        setPending((current) => ({ ...current, [kind]: item }));
        setIsSaved(false);
      }
    } catch {
      setError(UNREADABLE_PHOTO);
    }
    setIsBusy(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = readBanner(values);
    setError(form.error ?? "");
    if (form.error) return;

    setIsBusy(true);
    try {
      const changes = { ...form.banner };
      const uploads = [
        ["imagePath", pending.desktop],
        ["mobileImagePath", pending.mobile],
      ].filter(([, item]) => item);
      let done = 0;
      for (const [name, item] of uploads) {
        const before = done;
        changes[name] = await uploadPhoto(
          item.blob,
          { purpose: "home-banner" },
          (sent) => setProgress((before + sent) / uploads.length),
        );
        done += 1;
      }
      if (pending.desktop === null) changes.imagePath = null;
      if (pending.mobile === null) changes.mobileImagePath = null;

      const result = await api.patch("/home-banner", changes);
      setSaved({ desktop: result.imageUrl, mobile: result.mobileImageUrl });
      setPending({});
      setIsSaved(true);
    } catch (failure) {
      setError(failure.message);
    }
    setProgress(null);
    setIsBusy(false);
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit} noValidate>
      <p>
        La portada es la foto grande que se ve apenas se entra a la tienda, con
        el título y el botón encima. La acomodás dos veces, una para la
        computadora y otra para el celular, porque cada pantalla tiene otra
        forma.
      </p>

      <BannerPreview
        image={desktopImage}
        mobileImage={mobileImage}
        title={values.title}
        linkText={values.linkText}
      />

      <label className="admin-btn admin-btn--secondary admin-upload">
        {desktopImage ? "Cambiar foto" : "Agregar foto"}
        <input
          type="file"
          accept="image/*"
          disabled={isBusy}
          onChange={choose}
        />
      </label>
      {source && (
        <div className="admin-actions">
          <button
            className="admin-btn admin-btn--secondary admin-btn--small"
            type="button"
            disabled={isBusy}
            onClick={() => reframe("desktop")}
          >
            Reencuadrar para computadora
          </button>
          <button
            className="admin-btn admin-btn--secondary admin-btn--small"
            type="button"
            disabled={isBusy}
            onClick={() => reframe("mobile")}
          >
            Reencuadrar para celular
          </button>
        </div>
      )}
      {desktopImage && (
        <button
          className="admin-btn admin-btn--danger admin-btn--small"
          type="button"
          disabled={isBusy}
          onClick={() => {
            setPending(saved.desktop || saved.mobile ? { desktop: null, mobile: null } : {});
            setSource(null);
            setIsSaved(false);
          }}
        >
          Quitar foto
        </button>
      )}

      <label className="field">
        Título
        <input maxLength={80} {...field("title")} />
      </label>

      <label className="field">
        Texto del botón
        <input maxLength={40} {...field("linkText")} />
      </label>

      <label className="field">
        El botón lleva a
        <select {...field("linkTarget")}>
          {targetOptions(categories).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
      {isSaved && (
        <Toast message="Portada guardada." onClose={() => setIsSaved(false)} />
      )}

      {progress !== null && (
        <UploadProgress label="Subiendo las fotos de la portada" fraction={progress} />
      )}

      <button className="admin-btn admin-btn--primary" type="submit" disabled={isBusy}>
        {isBusy ? "Un momento…" : "Guardar"}
      </button>

      {framing && (
        <CropPhoto
          key={framing.kind}
          {...framing}
          frame={BANNER_FRAMES[framing.kind]}
        />
      )}
    </form>
  );
}

function Banner() {
  const banner = useResource("/home-banner");
  const categories = useResource("/admin/categories");
  const failed = [banner, categories].find(
    (resource) => resource.error && !resource.data,
  );

  if (failed) {
    return <LoadError error={failed.error} onRetry={failed.reload} />;
  }
  if (!banner.data || !categories.data) {
    return <p className="admin-loading">Cargando…</p>;
  }

  return (
    <>
      <h1>Portada</h1>
      <BannerForm banner={banner.data} categories={categories.data} />
    </>
  );
}

export default Banner;
