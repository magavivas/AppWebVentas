import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "./api";
import { readForm, toFormValues } from "./productRules";
import ProductPhotos from "./ProductPhotos";
import ProductStatus from "./ProductStatus";
import SizesField from "./SizesField";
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
  const [isDirty, setIsDirty] = useState(false);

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
    const form = readForm(values);
    setError(form.error ?? "");
    if (form.error) return;

    setIsSaving(true);
    let id = productId;
    try {
      if (id) {
        await api.patch(`/products/${id}`, form.product);
      } else {
        id = (await api.post("/products", form.product)).id;
        setProductId(id);
      }
      await api.patch(`/products/${id}/variants`, { variants: form.variants });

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
      <h1>{product ? "Editar producto" : "Nuevo producto"}</h1>
      {product ? (
        <ProductStatus
          productId={product.id}
          initialStatus={product.status}
          hasUnsavedChanges={isDirty}
        />
      ) : (
        <p>
          Se guarda como borrador: todavía no se ve en la tienda. Después de
          guardarlo vas a poder agregar fotos y publicarlo.
        </p>
      )}

      {product && (
        <ProductPhotos
          productId={product.id}
          initialImages={product.images}
        />
      )}

      <form className="admin-form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          Nombre
          <input maxLength={120} {...field("name")} />
        </label>

        <label className="field">
          Precio (en pesos)
          <input
            inputMode="decimal"
            placeholder="25.000"
            {...field("price")}
          />
        </label>

        <label className="field">
          Categoría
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
          Descripción (opcional)
          <textarea rows={4} maxLength={2000} {...field("description")} />
        </label>

        <SizesField
          sizes={values.sizes}
          onChange={(sizes) => change({ sizes })}
        />

        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        {isSaved && (
          <p className="admin-saved" role="status">
            Cambios guardados.
          </p>
        )}

        <button className="button" type="submit" disabled={isSaving}>
          {isSaving ? "Guardando…" : "Guardar"}
        </button>
        <Link className="text-button" to="/admin/productos">
          Volver a productos
        </Link>
      </form>
    </>
  );
}

export default ProductForm;
