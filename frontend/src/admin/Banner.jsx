import { useEffect, useState } from "react";
import { api } from "./api";
import { readBanner, targetOptions } from "./bannerRules";
import LoadError from "./LoadError";
import {
  BANNER_PHOTO_SIZE,
  resizeImage,
  UNREADABLE_PHOTO,
} from "./resizeImage";
import { uploadPhoto } from "./uploadPhoto";
import useResource from "./useResource";

function BannerForm({ banner, categories }) {
  const [values, setValues] = useState({
    title: banner.title,
    linkText: banner.linkText,
    linkTarget: banner.linkTarget,
  });
  const [savedUrl, setSavedUrl] = useState(banner.imageUrl);
  // Not saved yet: { blob, url } for a new picture, "removed", or null
  const [picture, setPicture] = useState(null);
  const [error, setError] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  // Frees the preview once it is no longer shown
  useEffect(() => {
    if (!picture?.url) return;
    return () => URL.revokeObjectURL(picture.url);
  }, [picture]);

  const preview = picture === "removed" ? null : (picture?.url ?? savedUrl);

  const field = (name) => ({
    value: values[name],
    onChange: (event) => {
      setValues({ ...values, [name]: event.target.value });
      setIsSaved(false);
    },
  });

  async function choose(event) {
    const [file] = event.target.files;
    // Lets the same file be chosen again
    event.target.value = "";
    if (!file) return;

    setError("");
    setIsSaved(false);
    setIsBusy(true);
    try {
      const blob = await resizeImage(file, BANNER_PHOTO_SIZE);
      setPicture({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setError(`${file.name}: ${UNREADABLE_PHOTO}`);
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
      if (picture === "removed") {
        changes.imagePath = null;
      } else if (picture) {
        changes.imagePath = await uploadPhoto(picture.blob, {
          purpose: "home-banner",
        });
      }
      const saved = await api.patch("/home-banner", changes);
      setSavedUrl(saved.imageUrl);
      setPicture(null);
      setIsSaved(true);
    } catch (failure) {
      setError(failure.message);
    }
    setIsBusy(false);
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit} noValidate>
      <div className="admin-banner">
        {preview ? (
          <img src={preview} alt="Foto de la portada" />
        ) : (
          <span>Sin foto</span>
        )}
      </div>
      <p>
        El celular recorta los costados y la computadora arriba y abajo: dejá lo
        importante en el centro.
      </p>

      <label className="admin-btn admin-btn--secondary admin-upload">
        {preview ? "Cambiar foto" : "Agregar foto"}
        <input
          type="file"
          accept="image/*"
          disabled={isBusy}
          onChange={choose}
        />
      </label>
      {preview && (
        <button
          className="admin-btn admin-btn--danger admin-btn--small"
          type="button"
          disabled={isBusy}
          onClick={() => {
            setPicture(savedUrl ? "removed" : null);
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
        <p className="admin-saved" role="status">
          Portada guardada.
        </p>
      )}

      <button className="admin-btn admin-btn--primary" type="submit" disabled={isBusy}>
        {isBusy ? "Un momento…" : "Guardar"}
      </button>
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
