import { Link, useLocation, useParams } from "react-router-dom";
import LoadError from "./LoadError";
import ProductForm from "./ProductForm";
import useResource from "./useResource";

function Pending({ resource }) {
  return resource.error ? (
    <LoadError error={resource.error} onRetry={resource.reload} />
  ) : (
    <p className="admin-loading">Cargando…</p>
  );
}

function ExistingProduct({ id, categories }) {
  const product = useResource(`/admin/products/${id}`);
  const { state } = useLocation();

  if (!product.data) return <Pending resource={product} />;

  return (
    <ProductForm
      key={id}
      product={product.data}
      categories={categories}
      justSaved={state?.saved}
    />
  );
}

function ProductEditor() {
  const { id } = useParams();
  const categories = useResource("/admin/categories");

  if (!categories.data) return <Pending resource={categories} />;

  // An existing draft can be completed in steps, even before any category
  if (categories.data.length === 0 && !id) {
    return (
      <>
        <h1>Nuevo producto</h1>
        <p>Primero creá al menos una categoría.</p>
        <Link className="admin-btn admin-btn--primary" to="/admin/categorias">
          Ir a categorías
        </Link>
      </>
    );
  }

  return id ? (
    <ExistingProduct id={id} categories={categories.data} />
  ) : (
    <ProductForm categories={categories.data} />
  );
}

export default ProductEditor;
