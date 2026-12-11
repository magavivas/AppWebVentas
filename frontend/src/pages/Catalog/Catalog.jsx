import { Link, useSearchParams } from "react-router-dom";
import ProductCatalog from "../../components/ProductCatalog/ProductCatalog";
import { getCategory, getNewProducts, getProducts } from "../../services/catalog";

// /tienda shows everything, /tienda?categoria=jeans one category and
// /novedades the latest products.
function Catalog({ onlyNew = false }) {
  const [searchParams] = useSearchParams();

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

export default Catalog;
