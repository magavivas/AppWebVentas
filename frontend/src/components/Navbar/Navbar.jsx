import { useState, useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router-dom";
import { HOME_BANNER, TOP_BAR_TEXT } from "../../config/store";
import useCatalog from "../../hooks/useCatalog";
import { getStoreLinks } from "../../utils/storeLinks";
import Icon from "../Icon/Icon";
import Logo from "../Logo/Logo";
import SearchPanel from "../SearchPanel/SearchPanel";
import "./Navbar.css";

function subscribeToScroll(callback) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

const isAtTop = () => window.scrollY < 10;

function Navbar({ cartItemsCount = 0, onOpenMenu, onOpenCart }) {
  const { pathname, search } = useLocation();
  const { getCategories } = useCatalog();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const atTop = useSyncExternalStore(subscribeToScroll, isAtTop);

  // Over the home banner the header is transparent until the page scrolls.
  const isOverBanner = pathname === "/" && atTop && !isSearchOpen;
  const className = [
    "navbar",
    isOverBanner && "navbar--over",
    isOverBanner && HOME_BANNER.image && "navbar--light",
  ]
    .filter(Boolean)
    .join(" ");

  const links = getStoreLinks(getCategories());

  return (
    <>
      <div className="top-bar">
        {/* The text is repeated so the marquee never shows a gap. */}
        <div className="top-bar__track">
          {Array.from({ length: 8 }, (_, index) => (
            <span key={index} aria-hidden={index > 0}>
              {TOP_BAR_TEXT}
            </span>
          ))}
        </div>
      </div>

      <header className={className}>
        <div className="navbar__row">
          <div>
            <button
              className="navbar__button navbar__menu-button"
              type="button"
              onClick={onOpenMenu}
              aria-label="Abrir menú"
            >
              <Icon name="menu" />
            </button>
            <Logo className="navbar__logo" />
          </div>

          <nav className="navbar__links" aria-label="Principal">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                aria-current={pathname + search === link.to ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="navbar__actions">
            <button
              className="navbar__button"
              type="button"
              onClick={() => setIsSearchOpen((open) => !open)}
              aria-label="Buscar"
              aria-expanded={isSearchOpen}
            >
              <Icon name="search" />
            </button>

            <button
              className="navbar__button"
              type="button"
              onClick={onOpenCart}
              aria-label={`Ver carrito (${cartItemsCount})`}
            >
              <Icon name="bag" />
              {cartItemsCount > 0 && (
                <span className="navbar__count">{cartItemsCount}</span>
              )}
            </button>
          </div>
        </div>

        {isSearchOpen && <SearchPanel onClose={() => setIsSearchOpen(false)} />}
      </header>
    </>
  );
}

export default Navbar;
