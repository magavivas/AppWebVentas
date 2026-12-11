import { useState } from "react";
import { Link } from "react-router-dom";
import { searchProducts } from "../../services/catalog";
import { formatPrice } from "../../utils/formatPrice";
import Icon from "../Icon/Icon";
import PhotoPlaceholder from "../PhotoPlaceholder/PhotoPlaceholder";
import "./SearchPanel.css";

function SearchPanel({ onClose }) {
  const [term, setTerm] = useState("");
  const results = searchProducts(term);

  function handleKeyDown(event) {
    if (event.key === "Escape") onClose();
  }

  return (
    <div className="search-panel" onKeyDown={handleKeyDown}>
      <div className="wrap">
        <div className="search-panel__field">
          <Icon name="search" />
          <input
            type="search"
            placeholder="¿Qué estás buscando?"
            aria-label="Buscar productos"
            autoComplete="off"
            autoFocus
            value={term}
            onChange={(event) => setTerm(event.target.value)}
          />
          <button className="text-button" type="button" onClick={onClose}>
            Cerrar
          </button>
        </div>

        {term.trim() !== "" && results.length === 0 && (
          <p className="search-panel__empty" role="status">
            No encontramos productos con esa búsqueda.
          </p>
        )}

        {results.length > 0 && (
          <ul className="search-panel__results">
            {results.map((product) => (
              <li key={product.id}>
                <Link to={`/producto/${product.id}`} onClick={onClose}>
                  <div className="search-panel__photo">
                    {product.images[0] ? (
                      <img src={product.images[0]} alt="" />
                    ) : (
                      <PhotoPlaceholder label="Sin imagen" />
                    )}
                  </div>
                  <small>{product.name}</small>
                  <span>{formatPrice(product.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default SearchPanel;
