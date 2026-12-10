import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Scrolls to the top on page changes (e.g. catalog to detail). It only reacts
// to path changes: switching the category filter (?categoria=) keeps the scroll.
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default ScrollToTop;
