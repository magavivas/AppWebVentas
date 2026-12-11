import { Link } from "react-router-dom";
import { getStoreLinks } from "../../utils/storeLinks";
import Drawer from "../Drawer/Drawer";
import Logo from "../Logo/Logo";
import "./SidebarMenu.css";

function SidebarMenu({ isOpen, onClose, categories = [] }) {
  const links = [
    ...getStoreLinks(categories),
    { label: "¿Cómo comprar?", to: "/ayuda" },
  ];

  return (
    <Drawer isOpen={isOpen} onClose={onClose} side="left" label="Menú">
      <nav className="sidebar-menu">
        <Logo className="sidebar-menu__logo" onClick={onClose} />

        {links.map((link) => (
          <Link key={link.to} to={link.to} onClick={onClose}>
            {link.label}
          </Link>
        ))}
      </nav>
    </Drawer>
  );
}

export default SidebarMenu;
