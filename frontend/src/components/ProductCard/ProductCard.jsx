import { Link } from "react-router-dom";
import { isSoldOut } from "../../services/catalog";
import { formatPrice } from "../../utils/formatPrice";
import PhotoPlaceholder from "../PhotoPlaceholder/PhotoPlaceholder";
import "./ProductCard.css";

function ProductCard({ product }) {
  const [mainImage, hoverImage] = product.images;
  const soldOut = isSoldOut(product);

  return (
    <article className={`product-card ${soldOut ? "product-card--sold-out" : ""}`}>
      <Link to={`/producto/${product.id}`}>
        <div className="product-card__photo">
          {mainImage ? (
            <img src={mainImage} alt="" loading="lazy" />
          ) : (
            <PhotoPlaceholder label={`${product.name} (sin imagen)`} />
          )}

          {hoverImage && (
            <img className="product-card__hover" src={hoverImage} alt="" loading="lazy" />
          )}

          {soldOut && <span className="product-card__badge">Sin stock</span>}
        </div>

        <div className="product-card__info">
          <h3>{product.name}</h3>
          <p>{formatPrice(product.price)}</p>
        </div>
      </Link>
    </article>
  );
}

export default ProductCard;
