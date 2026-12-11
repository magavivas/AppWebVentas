import { Link, useSearchParams } from "react-router-dom";
import CatalogGate from "../../components/CatalogGate/CatalogGate";
import ProductCatalog from "../../components/ProductCatalog/ProductCatalog";
import useCatalog from "../../hooks/useCatalog";

// /tienda shows everything, /tienda?categoria=jeans one category and
// /novedades the latest products.
function CatalogContent({ onlyNew }) {
  const [searchParams] = useSearchParams();
  const { getCategory, getNewProducts, getProducts } = useCatalog();

  // An unknown category in the URL shows everything.
  const category = onlyNew ? null : getCategory(searchParams.get("categoria"));

  let products = onlyNew ? getNewProducts() : getProducts();
  if (category) {
    products = products.filter((product) => product.category === category.slug);
  }

  const title = onlyNew ? "Novedades" : (category?.name ?? "La tienda");

  return (
    <main>
      <header className="page-header">
        <p className="breadcrumb">
          <Link to="/">Inicio</Link> / {title}
        </p>
        <h1>{title}</h1>
        {onlyNew && <p>Lo último que llegó a la tienda</p>}
      </header>

      {/* The key resets the filters when the section changes. */}
      <ProductCatalog key={title} products={products} />
    </main>
  );
}

function Catalog({ onlyNew = false }) {
  return (
    <CatalogGate>
      <CatalogContent onlyNew={onlyNew} />
    </CatalogGate>
  );
}

export default Catalog;
