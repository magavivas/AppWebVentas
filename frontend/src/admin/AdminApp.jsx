import { Link, Navigate, Route, Routes } from "react-router-dom";
import AdminHome from "./AdminHome";
import AdminLayout from "./AdminLayout";
import { isAuthConfigured, signOut } from "./auth";
import Banner from "./Banner";
import Categories from "./Categories";
import Login from "./Login";
import ProductEditor from "./ProductEditor";
import Products from "./Products";
import useAdminAccess from "./useAdminAccess";
import "./admin.css";

function Message({ title, children }) {
  return (
    <main className="admin-card">
      <h1>{title}</h1>
      {children}
      <Link className="admin-btn admin-btn--secondary" to="/">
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
        <button className="admin-btn admin-btn--primary" type="button" onClick={signOut}>
          Ingresar con otro usuario
        </button>
      </Message>
    );
  }
  if (status === "error") {
    return (
      <Message title="Sin conexión">
        <p>No pudimos comunicarnos con el servidor de la tienda.</p>
        <button className="admin-btn admin-btn--primary" type="button" onClick={retry}>
          Reintentar
        </button>
      </Message>
    );
  }

  return (
    <AdminLayout>
      <Routes>
        <Route index element={<AdminHome />} />
        <Route path="productos" element={<Products />} />
        <Route path="productos/nuevo" element={<ProductEditor />} />
        <Route path="productos/:id" element={<ProductEditor />} />
        <Route path="categorias" element={<Categories />} />
        <Route path="portada" element={<Banner />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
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
