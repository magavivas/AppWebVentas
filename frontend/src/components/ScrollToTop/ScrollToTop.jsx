import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Scrolls to the top on page changes, including a change of category
// (?categoria=), which is a different section of the store.
function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  return null;
}

export default ScrollToTop;
