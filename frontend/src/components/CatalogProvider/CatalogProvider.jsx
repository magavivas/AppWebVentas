import { useEffect, useMemo, useState } from "react";
import { CatalogContext } from "../../hooks/useCatalog";
import { createCatalog } from "../../services/catalog";
import { loadCatalog } from "../../services/catalogApi";

// Loads the whole catalog once and shares it with the store
function CatalogProvider({ children }) {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    loadCatalog().then(
      (data) => isCurrent && setState({ status: "ready", data }),
      () => isCurrent && setState({ status: "error" }),
    );

    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  const value = useMemo(
    () => ({
      ...createCatalog(state.data),
      status: state.status,
      retry() {
        setState({ status: "loading" });
        setAttempt((current) => current + 1);
      },
    }),
    [state],
  );

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}

export default CatalogProvider;
