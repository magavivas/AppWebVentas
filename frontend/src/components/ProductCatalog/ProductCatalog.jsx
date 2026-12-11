import { useState } from "react";
import ProductCard from "../ProductCard/ProductCard";
import "./ProductCatalog.css";

const unique = (values) => [...new Set(values.filter(Boolean))];

// Choosing the active option again removes the filter.
function Filter({ label, options, selected, onSelect }) {
  if (options.length < 2) return null;

  return (
    <div className="catalog-filter" role="group" aria-label={label}>
      <span>{label}</span>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={selected === option}
          onClick={() => onSelect(selected === option ? null : option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function ProductCatalog({ products = [] }) {
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);

  const sizes = unique(
    products.flatMap((product) => product.variants.map((variant) => variant.size))
  ).sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
  const colors = unique(products.map((product) => product.color)).sort((a, b) =>
    a.localeCompare(b, "es")
  );

  const visibleProducts = products.filter(
    (product) =>
      (!size ||
        product.variants.some(
          (variant) => variant.size === size && variant.stock > 0
        )) &&
      (!color || product.color === color)
  );

  return (
    <section>
      <div className="catalog-filters">
        <Filter label="Talle" options={sizes} selected={size} onSelect={setSize} />
        <Filter label="Color" options={colors} selected={color} onSelect={setColor} />
      </div>

      <p className="catalog-count" role="status">
        {visibleProducts.length}{" "}
        {visibleProducts.length === 1 ? "producto" : "productos"}
      </p>

      <div className="catalog-grid">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}

        {visibleProducts.length === 0 && (
          <p className="catalog-grid__empty">
            {products.length === 0
              ? "Todavía no hay productos en esta sección."
              : "No hay productos con ese filtro."}
          </p>
        )}
      </div>
    </section>
  );
}

export default ProductCatalog;
