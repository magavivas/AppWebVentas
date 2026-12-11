import { useRef } from "react";
import Icon from "../Icon/Icon";
import ProductCard from "../ProductCard/ProductCard";
import "./ProductRail.css";

// Horizontal list of products that slides with swipe or arrows.
function ProductRail({ products, label }) {
  const railRef = useRef(null);

  function slide(direction) {
    const rail = railRef.current;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.9 });
  }

  return (
    <div className="product-rail">
      <button
        className="product-rail__arrow product-rail__arrow--previous"
        type="button"
        onClick={() => slide(-1)}
        aria-label="Anterior"
      >
        <Icon name="left" />
      </button>

      <div className="product-rail__list" ref={railRef} tabIndex={0} aria-label={label}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <button
        className="product-rail__arrow product-rail__arrow--next"
        type="button"
        onClick={() => slide(1)}
        aria-label="Siguiente"
      >
        <Icon name="right" />
      </button>
    </div>
  );
}

export default ProductRail;
