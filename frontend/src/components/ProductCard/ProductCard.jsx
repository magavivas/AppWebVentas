import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/formatPrice";
import "./ProductCard.css";

/* Expects a product shaped like:
   product = {
    id: 1,
    name: "...",
    price: ...
    }
    */
function ProductCard({ product }) {
  const mainImage = product.images[0];

  return (
    <article className="product-card">
      <Link className="product-card__image-link" to={`/producto/${product.id}`}>
        {mainImage ? (
          <img
            className="product-card__image"
            src={mainImage}
            alt={product.name}
          />
        ) : (
          <div
            className="product-card__image"
            role="img"
            aria-label={`${product.name} (sin imagen)`}
          />
        )}
      </Link>

      <div className="product-card__content">
        <p className="product-card__category">{product.category}</p>

        <h3 className="product-card__title">
          <Link to={`/producto/${product.id}`}>{product.name}</Link>
        </h3>

        {/* formatPrice turns 25000 into $ 25.000 */}
        <p className="product-card__price">{formatPrice(product.price)}</p>
      </div>
    </article>
  );
}

export default ProductCard;
