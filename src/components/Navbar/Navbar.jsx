import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar({
  searchTerm, // text typed by the user
  onSearchChange, // called on every keystroke
  onSearchSubmit, // runs when the user presses Enter
  cartItemsCount = 0, 
  onOpenMenu, // opens the side menu
}) {
  return (
    <header className="navbar">
      <div className="navbar__top">
        <button
          className="navbar__menu-button"
          type="button"
          onClick={onOpenMenu} // opens the side menu
          aria-label="Abrir menú"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <Link className="navbar__logo" to="/">
          Malva
        </Link>

        <Link className="navbar__cart" to="/carrito" aria-label="Ver carrito">
          <span className="navbar__cart-icon">🛒</span>

          {cartItemsCount > 0 && (
            <span className="navbar__cart-count">{cartItemsCount}</span>
          )}
        </Link>
      </div>

      <form className="navbar__search" onSubmit={onSearchSubmit}>
        <input
          type="search"
          placeholder="Buscar productos"
          aria-label="Buscar productos"
          value={searchTerm}
          onChange={onSearchChange} // captures every change: j, je, jea, jean
        />
      </form>
    </header>
  );
}

export default Navbar;