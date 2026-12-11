import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon/Icon";
import { formatPrice } from "../utils/formatPrice";
import LoadError from "./LoadError";
import {
  PAGE_SIZE,
  primaryImage,
  productsQuery,
  statusLabel,
  STATUSES,
  sizesSummary,
} from "./productList";
import useResource from "./useResource";

function ProductRow({ product }) {
  const image = primaryImage(product);

  return (
    <li className="admin-item admin-product">
      <Link to={`/admin/productos/${product.id}`}>
        {image ? (
          <img src={image.url} alt="" loading="lazy" />
        ) : (
          <span className="admin-product__nophoto">Sin foto</span>
        )}
        <div>
          <strong>{product.name}</strong>
          <span>
            {/* The API works in cents */}
            {formatPrice(product.price / 100)} · {sizesSummary(product)}
          </span>
          <span>
            {product.category.name}
            {product.color && ` · ${product.color}`}
          </span>
          <span className={`admin-status admin-status--${product.status}`}>
            {statusLabel(product.status)}
          </span>
        </div>
      </Link>
    </li>
  );
}

function Results({ filters, onPage }) {
  const { data, error, reload } = useResource(productsQuery(filters));

  if (!data) {
    return error ? (
      <LoadError error={error} onRetry={reload} />
    ) : (
      <p className="admin-loading">Cargando…</p>
    );
  }

  const { items, total } = data;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const isFiltered = Boolean(filters.status || filters.search);

  if (items.length === 0) {
    return (
      <p>
        {isFiltered
          ? "No hay productos que coincidan."
          : "Todavía no hay productos."}
      </p>
    );
  }

  return (
    <>
      <p>{total === 1 ? "1 producto" : `${total} productos`}</p>
      <ul className="admin-list">
        {items.map((product) => (
          <ProductRow key={product.id} product={product} />
        ))}
      </ul>

      {pages > 1 && (
        <div className="admin-pages">
          <button
            className="admin-btn admin-btn--secondary admin-btn--small"
            type="button"
            disabled={filters.page <= 1}
            onClick={() => onPage(filters.page - 1)}
          >
            Anterior
          </button>
          <span>
            {filters.page} de {pages}
          </span>
          <button
            className="admin-btn admin-btn--secondary admin-btn--small"
            type="button"
            disabled={filters.page >= pages}
            onClick={() => onPage(filters.page + 1)}
          >
            Siguiente
          </button>
        </div>
      )}
    </>
  );
}

function Products() {
  // The filters live in the address, so "back" keeps them
  const [params, setParams] = useSearchParams();
  const filters = {
    status: params.get("estado") ?? "",
    search: params.get("buscar") ?? "",
    page: Math.max(1, Number.parseInt(params.get("pagina"), 10) || 1),
  };
  const [text, setText] = useState(filters.search);

  function change(next) {
    const { status, search, page } = { ...filters, page: 1, ...next };
    setParams(
      {
        ...(status && { estado: status }),
        ...(search && { buscar: search }),
        ...(page > 1 && { pagina: String(page) }),
      },
      { replace: true },
    );
  }

  function handleSearch(event) {
    event.preventDefault();
    change({ search: text.trim() });
  }

  return (
    <>
      <h1>Productos</h1>

      <Link className="admin-btn admin-btn--primary admin-new" to="/admin/productos/nuevo">
        <Icon name="plus" />
        Nuevo producto
      </Link>

      <form className="admin-inline" role="search" onSubmit={handleSearch}>
        <input
          type="search"
          aria-label="Buscar por nombre"
          placeholder="Buscar por nombre"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            // Emptying the field removes the search
            if (!event.target.value) change({ search: "" });
          }}
        />
        <button className="admin-btn admin-btn--primary" type="submit">
          Buscar
        </button>
      </form>

      <div className="admin-filters">
        {[{ value: "", plural: "Todos" }, ...STATUSES].map((status) => (
          <button
            key={status.value}
            type="button"
            aria-pressed={filters.status === status.value}
            onClick={() => change({ status: status.value })}
          >
            {status.plural}
          </button>
        ))}
      </div>

      <Results filters={filters} onPage={(page) => change({ page })} />
    </>
  );
}

export default Products;
