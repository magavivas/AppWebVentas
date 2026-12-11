import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Where each visited screen was scrolled to, by history entry
const positions = new Map();
const TRIES = 40;

// Goes back to a saved position. The content may still be loading, so it
// tries again for a moment until the page is tall enough.
function restore(top) {
  let tries = 0;
  const attempt = () => {
    window.scrollTo(0, top);
    const reached = Math.abs(window.scrollY - top) < 2;
    if (!reached && ++tries < TRIES) timer = setTimeout(attempt, 50);
  };
  let timer = setTimeout(attempt, 0);
  return () => clearTimeout(timer);
}

// Scrolls to the top when going to a new page, including a change of category
// (?categoria=), which is a different section of the store. Going back or
// forward returns to where that screen was left.
function ScrollToTop() {
  const location = useLocation();
  const type = useNavigationType();
  const { pathname, search, key } = location;
  const current = useRef(key);

  // Remembers the position while it is scrolled
  useEffect(() => {
    const save = () => positions.set(current.current, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, []);

  // Before the new page paints, so the scroll caused by its content is not
  // saved as the position of the page that was left
  useLayoutEffect(() => {
    current.current = key;
  }, [key]);

  useEffect(() => {
    if (type === "POP" && positions.has(key)) {
      return restore(positions.get(key));
    }
    window.scrollTo(0, 0);
  }, [pathname, search, key, type]);

  return null;
}

export default ScrollToTop;
