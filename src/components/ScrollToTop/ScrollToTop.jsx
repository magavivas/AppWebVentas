import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Al cambiar de página (por ejemplo, del catálogo al detalle) vuelve al
// principio. Solo reacciona a cambios de ruta: cambiar el filtro de
// categoría (?categoria=) no mueve el scroll.
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default ScrollToTop;
