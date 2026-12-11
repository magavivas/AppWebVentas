import { Link } from "react-router-dom";
import Icon from "../components/Icon/Icon";
import { productsQuery, STATUSES } from "./productList";
import useResource from "./useResource";

const STATUS_ICONS = {
  PUBLISHED: "check-circle",
  DRAFT: "edit-lines",
  ARCHIVED: "archive-down",
};

const SECTIONS = [
  {
    to: "/admin/productos",
    icon: "box",
    title: "Productos",
    text: "Cargar, editar y buscar artículos",
  },
  {
    to: "/admin/categorias",
    icon: "shapes",
    title: "Categorías",
    text: "Crear, ordenar y ocultar secciones",
  },
  {
    to: "/admin/portada",
    icon: "gallery",
    title: "Portada",
    text: "Foto principal, título y botón",
  },
];

// How many products have a status; the list itself is not needed
function Count({ status }) {
  const { data } = useResource(
    productsQuery({ status: status.value, limit: 1 }),
  );

  return (
    <li>
      <Link to={`/admin/productos?estado=${status.value}`}>
        <span className="admin-counts__top">
          <strong>{data?.total ?? "–"}</strong>
          <Icon name={STATUS_ICONS[status.value]} />
        </span>
        <span
          className={`admin-counts__chip admin-counts__chip--${status.value}`}
        >
          {status.plural}
        </span>
      </Link>
    </li>
  );
}

function AdminHome() {
  return (
    <>
      <h1>Panel de Malva</h1>

      <h2 className="admin-label">Resumen del catálogo</h2>
      <ul className="admin-counts">
        {STATUSES.map((status) => (
          <Count key={status.value} status={status} />
        ))}
      </ul>

      <Link
        className="admin-btn admin-btn--primary admin-newproduct"
        to="/admin/productos/nuevo"
      >
        <Icon name="plus-circle" />
        Cargar nuevo producto
      </Link>

      <h2 className="admin-label">¿Qué querés gestionar?</h2>
      <ul className="admin-menu">
        {SECTIONS.map(({ to, icon, title, text }) => (
          <li key={to}>
            <Link to={to}>
              <span className="admin-menu__icon">
                <Icon name={icon} />
              </span>
              <span className="admin-menu__text">
                <strong>{title}</strong>
                <span>{text}</span>
              </span>
              <Icon name="right" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default AdminHome;
