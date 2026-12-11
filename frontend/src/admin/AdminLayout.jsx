import { Link, useLocation } from "react-router-dom";
import Logo from "../components/Logo/Logo";
import { signOut } from "./auth";

function AdminLayout({ children }) {
  const { pathname } = useLocation();
  const isHome = pathname.replace(/\/$/, "") === "/admin";

  return (
    <>
      <header className="admin-header">
        <Logo />
        <nav>
          <Link className="admin-btn admin-btn--quiet admin-btn--small" to="/">
            Ver tienda
          </Link>
          <button className="admin-btn admin-btn--secondary admin-btn--small" type="button" onClick={signOut}>
            Salir
          </button>
        </nav>
      </header>
      <main className="admin-main">
        {!isHome && (
          <Link className="admin-btn admin-btn--secondary admin-btn--small admin-back" to="/admin">
            ← Panel
          </Link>
        )}
        {children}
      </main>
    </>
  );
}

export default AdminLayout;
