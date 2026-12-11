import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

// Data of one API route, with a way to ask for it again
export default function useResource(path) {
  const [state, setState] = useState({});

  const reload = useCallback(async () => {
    try {
      const data = await api.get(path);
      setState({ data });
    } catch (error) {
      // What was already shown stays on screen
      setState((current) => ({ ...current, error }));
      throw error;
    }
  }, [path]);

  useEffect(() => {
    // The error is kept in the state
    reload().catch(() => {});
  }, [reload]);

  return { ...state, reload };
}
