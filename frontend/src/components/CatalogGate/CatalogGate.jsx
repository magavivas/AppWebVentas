import useCatalog from "../../hooks/useCatalog";
import "./CatalogGate.css";

// Shows its content once the catalog is loaded
function CatalogGate({ children }) {
  const { status, retry } = useCatalog();

  if (status === "ready") return children;

  return (
    <div className="catalog-gate" role="status">
      {status === "loading" ? (
        <p>Cargando productos…</p>
      ) : (
        <>
          <p>
            No pudimos cargar los productos. Revisá tu internet e intentá de
            nuevo.
          </p>
          <button className="button" type="button" onClick={retry}>
            Reintentar
          </button>
        </>
      )}
    </div>
  );
}

export default CatalogGate;
