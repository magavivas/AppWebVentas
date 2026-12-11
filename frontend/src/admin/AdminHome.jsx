import { Link } from "react-router-dom";

function AdminHome() {
  return (
    <>
      <h1>Panel de Malva</h1>
      <ul className="admin-menu">
        <li>
          <Link to="/admin/categorias">
            <strong>Categorías</strong>
            <span>Crear, ordenar y ocultar</span>
          </Link>
        </li>
      </ul>
      <p>Pronto vas a poder cargar productos y editar la portada.</p>
    </>
  );
}

export default AdminHome;
