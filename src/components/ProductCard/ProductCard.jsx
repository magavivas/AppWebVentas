import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/formatPrice";
import "./ProductCard.css";

/* Recibe un product de este formato:
   product = {
    id: 1,
    nombre: "...",
    precio: ...
    }
    */
function ProductCard({ product }) {
  const mainImage = product.imagenes[0];

  return (
    <article className="product-card">
      <Link className="product-card__image-link" to={`/producto/${product.id}`}>
        {mainImage ? (
          <img
            className="product-card__image"
            src={mainImage}
            alt={product.nombre}
          />
        ) : (
          <div
            className="product-card__image"
            role="img"
            aria-label={`${product.nombre} (sin imagen)`}
          />
        )}
      </Link>

      <div className="product-card__content">
        <p className="product-card__category">{product.categoria}</p>

        <h3 className="product-card__title">
          <Link to={`/producto/${product.id}`}>{product.nombre}</Link>
        </h3>

        {/* formatPrice pasa de 25000 a $ 25.000 */}
        <p className="product-card__price">{formatPrice(product.precio)}</p>
      </div>
    </article>
  );
}

export default ProductCard;
