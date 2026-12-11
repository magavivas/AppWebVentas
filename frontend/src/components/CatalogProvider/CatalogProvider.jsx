import { useEffect, useMemo, useState } from "react";
import { HOME_BANNER } from "../../config/store";
import { CatalogContext } from "../../hooks/useCatalog";
import { createCatalog } from "../../services/catalog";
import { loadCatalog, loadHomeBanner } from "../../services/catalogApi";

// Loads the whole catalog and the home banner once and shares them with the store
function CatalogProvider({ children }) {
  const [state, setState] = useState({ status: "loading" });
  // null until it arrives, so the default texts do not flash before the real ones
  const [banner, setBanner] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    loadCatalog().then(
      (data) => isCurrent && setState({ status: "ready", data }),
      () => isCurrent && setState({ status: "error" }),
    );
    // On its own: the catalog does not depend on the banner, nor the reverse
    loadHomeBanner().then(
      (data) => isCurrent && setBanner(data),
      () => isCurrent && setBanner(HOME_BANNER),
    );

    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  const value = useMemo(
    () => ({
      ...createCatalog(state.data),
      status: state.status,
      banner,
      retry() {
        setState({ status: "loading" });
        setAttempt((current) => current + 1);
      },
    }),
    [state, banner],
  );

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}

export default CatalogProvider;
