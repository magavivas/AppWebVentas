import { createContext, useContext } from "react";

export const CatalogContext = createContext(null);

// The catalog of the store, with `status` ("loading", "ready" or "error") and
// the home `banner` (null while it loads)
export default function useCatalog() {
  return useContext(CatalogContext);
}
