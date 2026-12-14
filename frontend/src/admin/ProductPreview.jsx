import { formatPrice } from "../utils/formatPrice";
import { parsePrice, parseStock } from "./productRules";

// The same order as the store: the main photo first
function firstPhoto(images) {
  const [first] = [...images].sort(
    (a, b) => b.isPrimary - a.isPrimary || a.position - b.position,
  );
  return first?.url ?? "";
}

function Photo({ url }) {
  return url ? <img src={url} alt="" /> : <span>Foto pendiente</span>;
}

// How the product looks in the store, from what is in the form right now
function ProductPreview({ values, images }) {
  const url = firstPhoto(images);
  const name = values.name.trim() || "Nombre del producto";
  const cents = parsePrice(values.price);
  const price =
    cents === null ? "Precio pendiente" : formatPrice(cents / 100);
  const color = values.color.trim();
  const description = values.description.trim();
  const sizes = values.sizes.filter((row) => row.size.trim());

  return (
    <section className="admin-preview" aria-label="Vista previa">
      <h2>Vista previa</h2>
      <p>Así se ve en la tienda. Cambia mientras escribís.</p>

      <div className="admin-preview__row">
        <figure className="admin-preview__card">
          <figcaption>En el listado</figcaption>
          <div className="admin-preview__photo admin-preview__photo--square">
            <Photo url={url} />
          </div>
          <strong>{name}</strong>
          <span>{price}</span>
        </figure>

        <figure className="admin-preview__page">
          <figcaption>Al abrir el producto</figcaption>
          <div className="admin-preview__photo admin-preview__photo--tall">
            <Photo url={url} />
          </div>
          <strong>{name}</strong>
          <span>{price}</span>
          {color && <small>Color: {color}</small>}
          {sizes.length > 0 && (
            <div className="admin-preview__sizes">
              {sizes.map(({ size, stock }, index) => (
                <i
                  key={index}
                  className={parseStock(stock) === 0 ? "is-soldout" : ""}
                >
                  {size.trim()}
                </i>
              ))}
            </div>
          )}
          {description && (
            <p className="admin-preview__description">
              <b>Descripción</b>
              {description}
            </p>
          )}
        </figure>
      </div>
    </section>
  );
}

export default ProductPreview;
