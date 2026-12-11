import { Link } from "react-router-dom";
import AdminLayout from "./AdminLayout";
import { isAuthConfigured, signOut } from "./auth";
import Login from "./Login";
import useAdminAccess from "./useAdminAccess";
import "./admin.css";

function Message({ title, children }) {
  return (
    <main className="admin-card">
      <h1>{title}</h1>
      {children}
      <Link className="text-button" to="/">
        Volver a la tienda
      </Link>
    </main>
  );
}

function Panel() {
  const { status, retry } = useAdminAccess();

  if (status === "loading") {
    return <p className="admin-loading">Cargando…</p>;
  }
  if (status === "signedOut") {
    return <Login />;
  }
  if (status === "forbidden") {
    return (
      <Message title="Sin permiso">
        <p>Tu usuario no puede administrar la tienda.</p>
        <button className="button" type="button" onClick={signOut}>
          Ingresar con otro usuario
        </button>
      </Message>
    );
  }
  if (status === "error") {
    return (
      <Message title="Sin conexión">
        <p>No pudimos comunicarnos con el servidor de la tienda.</p>
        <button className="button" type="button" onClick={retry}>
          Reintentar
        </button>
      </Message>
    );
  }

  return (
    <AdminLayout>
      <h1>Panel de Malva</h1>
      <p>
        Ya ingresaste. Desde acá vas a poder administrar las categorías, los
        productos y la portada.
      </p>
    </AdminLayout>
  );
}

function AdminApp() {
  if (!isAuthConfigured) {
    return (
      <Message title="Falta configurar">
        <p>El panel todavía no está configurado en este sitio.</p>
      </Message>
    );
  }
  return <Panel />;
}

export default AdminApp;
