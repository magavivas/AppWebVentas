import { Link } from "react-router-dom";
import Logo from "../components/Logo/Logo";
import { signOut } from "./auth";

function AdminLayout({ children }) {
  return (
    <>
      <header className="admin-header">
        <Logo />
        <nav>
          <Link className="text-button" to="/">
            Ver tienda
          </Link>
          <button className="text-button" type="button" onClick={signOut}>
            Salir
          </button>
        </nav>
      </header>
      <main className="admin-main">{children}</main>
    </>
  );
}

export default AdminLayout;
