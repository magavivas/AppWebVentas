import { createContext, useContext } from "react";

export const CatalogContext = createContext(null);

// The catalog of the store, with `status` ("loading", "ready" or "error")
export default function useCatalog() {
  return useContext(CatalogContext);
}
