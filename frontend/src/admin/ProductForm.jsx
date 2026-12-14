import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "./api";
import {
  defaultStock,
  parsePrice,
  pendingFields,
  readForm,
  toFormValues,
} from "./productRules";
import { missingFromForm } from "./statusRules";
import { statusLabel } from "./productList";
import { saveProduct } from "./saveProduct";
import ProductPhotos from "./ProductPhotos";
import ProductPreview from "./ProductPreview";
import ProductStatus from "./ProductStatus";
import SizesField from "./SizesField";
import Toast from "./Toast";
import UploadProgress from "./UploadProgress";
import useColors from "./useColors";

// A published product must stay complete
const SAVE_ERRORS = {
  409: "Un producto publicado necesita precio mayor a 0, una categoría visible y al menos un talle.",
};

function ProductForm({ product, categories, justSaved = false }) {
  const navigate = useNavigate();
  const colors = useColors();
  const [values, setValues] = useState(() => toFormValues(product));
  // Set after creating, so a retry edits instead of creating a second one
  const [productId, setProductId] = useState(product?.id);
  const [error, setError] = useState("");
  const [isSaved, setIsSaved] = useState(justSaved);
  const [isSaving, setIsSaving] = useState(false);
  const [saveProgress, setSaveProgress] = useState(0);
  const [isDirty, setIsDirty] = useState(false);
  const [images, setImages] = useState(product?.images ?? []);
  const [status, setStatus] = useState(product?.status);
  const [tab, setTab] = useState("data");
  // What the saved product still lacks; it gets shorter with each save
  const [pending, setPending] = useState(() => pendingFields(product));

  const pendingMark = (name) =>
    pending.includes(name) && <span className="admin-pending">Pendiente</span>;

  function change(changes) {
    setValues((current) => ({ ...current, ...changes }));
    setIsSaved(false);
    setIsDirty(true);
  }

  const field = (name) => ({
    value: values[name],
    onChange: (event) => change({ [name]: event.target.value }),
  });

  async function handleSubmit(event) {
    event.preventDefault();
    const form = readForm(values, pending);
    setError(form.error ?? "");
    if (form.error) return;

    setIsSaving(true);
    try {
      const id = await saveProduct(
        api,
        productId,
        form,
        setProductId,
        setSaveProgress,
        () =>
          setPending((fields) =>
            fields.filter((name) => !(name in form.product)),
          ),
      );

      if (!product) {
        navigate(`/admin/productos/${id}`, {
          replace: true,
          state: { saved: true },
        });
        return;
      }
      setIsSaved(true);
      setIsDirty(false);
    } catch (failure) {
      setError(SAVE_ERRORS[failure.status] ?? failure.message);
    }
    setIsSaving(false);
  }

  return (
    <>
      <div className="admin-titlebar">
        <h1>{product ? "Editar producto" : "Nuevo producto"}</h1>
        {status && (
          <span className={`admin-chip admin-chip--${status}`}>
            {statusLabel(status)}
          </span>
        )}
      </div>

      {product && (
        <div className="admin-tabs" role="tablist" aria-label="Secciones">
          {[
            ["data", "Datos"],
            ["status", "Estado"],
            ["photos", `Fotos (${images.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              id={`tab-${key}`}
              type="button"
              role="tab"
              aria-selected={tab === key}
              aria-controls={`panel-${key}`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {!product && (
        <p>
          Se guarda como borrador: todavía no se ve en la tienda. Después de
          guardarlo vas a poder agregar fotos y publicarlo.
        </p>
      )}

      <section
        className="admin-section"
        id="panel-data"
        role="tabpanel"
        aria-labelledby="tab-data"
        hidden={tab !== "data"}
      >
      <form className="admin-form" onSubmit={handleSubmit} noValidate>
        {pending.length > 0 && (
          <p>
            A este borrador le faltan datos. Podés guardar lo que tengas y
            completar el resto después.
          </p>
        )}

        <label className="field">
          <span>Nombre {pendingMark("name")}</span>
          <input maxLength={120} {...field("name")} />
        </label>

        <label className="field">
          <span>Precio (en pesos) {pendingMark("price")}</span>
          <input
            inputMode="decimal"
            // An example here would look like a price on a pending field
            placeholder={pending.includes("price") ? "" : "25.000"}
            {...field("price")}
          />
        </label>

        <label className="field">
          <span>Categoría {pendingMark("categoryId")}</span>
          <select {...field("categoryId")}>
            <option value="">Elegí una</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
                {!category.active && " (oculta)"}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Color
          <input maxLength={40} {...field("color")} />
        </label>
        {colors.length > 0 && (
          <div className="admin-filters" aria-label="Colores usados">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                aria-pressed={values.color === color}
                onClick={() => change({ color })}
              >
                {color}
              </button>
            ))}
          </div>
        )}

        <label className="field">
          Descripción del producto (opcional)
          <textarea rows={4} maxLength={2000} {...field("description")} />
        </label>

        <SizesField
          sizes={values.sizes}
          defaultStock={defaultStock(product)}
          onChange={(sizes) => change({ sizes })}
        />

        <ProductPreview values={values} images={images} />

        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        {isSaved && (
          <Toast message="Cambios guardados." onClose={() => setIsSaved(false)} />
        )}

        {isSaving && (
          <UploadProgress label="Guardando cambios" fraction={saveProgress} />
        )}

        <button className="admin-btn admin-btn--primary" type="submit" disabled={isSaving}>
          {isSaving ? "Guardando…" : "Guardar"}
        </button>
        <Link
          className="admin-btn admin-btn--secondary"
          to="/admin/productos"
          onClick={(event) => {
            // Came from the list: go back to it as it was (filter, page, position)
            if (window.history.state?.idx > 0) {
              event.preventDefault();
              navigate(-1);
            }
          }}
        >
          Volver a productos
        </Link>
      </form>
      </section>

      {product && (
        <section
          className="admin-section"
          id="panel-photos"
          role="tabpanel"
          aria-labelledby="tab-photos"
          hidden={tab !== "photos"}
        >
          <ProductPhotos
            productId={product.id}
            images={images}
            onImages={setImages}
          />
        </section>
      )}

      {product && (
        <section
          className="admin-section"
          id="panel-status"
          role="tabpanel"
          aria-labelledby="tab-status"
          hidden={tab !== "status"}
        >
          <ProductStatus
            productId={product.id}
            status={status}
            onStatus={setStatus}
            hasUnsavedChanges={isDirty}
            lacking={missingFromForm({
              name: values.name,
              priceInCents: parsePrice(values.price),
              category: categories.find(({ id }) => id === values.categoryId),
              sizes: values.sizes,
            })}
          />
        </section>
      )}
    </>
  );
}

export default ProductForm;
