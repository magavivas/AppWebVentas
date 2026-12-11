import { Link } from "react-router-dom";
import { productsQuery, STATUSES } from "./productList";
import useResource from "./useResource";

// How many products have a status; the list itself is not needed
function Count({ status }) {
  const { data } = useResource(
    productsQuery({ status: status.value, limit: 1 }),
  );

  return (
    <li>
      <Link to={`/admin/productos?estado=${status.value}`}>
        <strong>{data?.total ?? "–"}</strong>
        <span>{status.plural}</span>
      </Link>
    </li>
  );
}

function AdminHome() {
  return (
    <>
      <h1>Panel de Malva</h1>

      <ul className="admin-counts">
        {STATUSES.map((status) => (
          <Count key={status.value} status={status} />
        ))}
      </ul>

      <ul className="admin-menu">
        <li>
          <Link to="/admin/productos">
            <strong>Productos</strong>
            <span>Cargar, editar y buscar</span>
          </Link>
        </li>
        <li>
          <Link to="/admin/categorias">
            <strong>Categorías</strong>
            <span>Crear, ordenar y ocultar</span>
          </Link>
        </li>
        <li>
          <Link to="/admin/portada">
            <strong>Portada</strong>
            <span>Foto, título y botón del inicio</span>
          </Link>
        </li>
      </ul>
    </>
  );
}

export default AdminHome;
