import { Link } from "react-router-dom";
import {
  buildWhatsAppUrl,
  CITY,
  EMAIL,
  INSTAGRAM,
  STORE_NAME,
  WHATSAPP_PHONE,
} from "../../config/store";
import useCatalog from "../../hooks/useCatalog";
import { categoryPath } from "../../utils/storeLinks";
import Icon from "../Icon/Icon";
import Logo from "../Logo/Logo";
import "./Footer.css";

function Footer() {
  const { getCategories } = useCatalog();

  return (
    <>
      <footer className="footer">
        <div className="wrap footer__columns">
          <div className="footer__brand">
            <Logo />
            <p>Indumentaria femenina con envíos a todo el país.</p>
          </div>

          <div>
            <h2>Comprar</h2>
            {getCategories().map((category) => (
              <Link key={category.slug} to={categoryPath(category.slug)}>
                {category.name}
              </Link>
            ))}
          </div>

          <div>
            <h2>Ayuda</h2>
            <Link to="/ayuda">¿Cómo comprar?</Link>
            <a
              href={buildWhatsAppUrl("Hola! Necesito ayuda con los talles.")}
              target="_blank"
              rel="noreferrer"
            >
              Guía de talles
            </a>
          </div>

          <div>
            <h2>Contacto</h2>
            <a
              href={buildWhatsAppUrl("Hola! Quería hacer una consulta.")}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp +{WHATSAPP_PHONE}
            </a>
            {EMAIL && <a href={`mailto:${EMAIL}`}>{EMAIL}</a>}
            {INSTAGRAM && (
              <a
                href={`https://instagram.com/${INSTAGRAM}`}
                target="_blank"
                rel="noreferrer"
              >
                Instagram @{INSTAGRAM}
              </a>
            )}
            <span>{CITY}</span>
          </div>
        </div>

        <p className="footer__legal">
          © {new Date().getFullYear()} {STORE_NAME} ·{" "}
          <Link to="/admin">Acceso administración</Link>
        </p>
      </footer>

      <a
        className="whatsapp-float"
        href={buildWhatsAppUrl("Hola! Quería hacer una consulta.")}
        target="_blank"
        rel="noreferrer"
        aria-label="Escribinos por WhatsApp"
      >
        <Icon name="chat" />
      </a>
    </>
  );
}

export default Footer;
