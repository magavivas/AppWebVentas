import { Link } from "react-router-dom";
import "./SidebarMenu.css";

function SidebarMenu({ isOpen, onClose, categories = [] }) {
  /* the sidebar-menu--open class is what slides the panel in */
  return (
    <div className={`sidebar-menu ${isOpen ? "sidebar-menu--open" : ""}`}> 
        
      <button
        className="sidebar-menu__overlay"
        type="button"
        onClick={onClose}
        aria-label="Cerrar menú"
      ></button>

      <aside className="sidebar-menu__panel">
        <div className="sidebar-menu__header">
          <h2>Menú</h2>

          <button
            className="sidebar-menu__close"
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
          >
            ×
          </button>
        </div>

        <nav className="sidebar-menu__nav">
          <Link to="/" onClick={onClose}>
            Inicio
          </Link>

          <Link to="/carrito" onClick={onClose}>
            Carrito
          </Link>
        </nav>

        <div className="sidebar-menu__section">
          <h3>Categorías</h3>

          <div className="sidebar-menu__categories">
            {categories.map((category) => (
              <Link
                key={category}
                to={`/?categoria=${encodeURIComponent(category)}`}
                onClick={onClose}
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

export default SidebarMenu;