import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";

// Data of one API route, with a way to ask for it again
export default function useResource(path) {
  const [state, setState] = useState({});
  const latest = useRef(0);

  const reload = useCallback(async () => {
    // A slow answer to an older request must not replace a newer one
    const request = ++latest.current;
    try {
      const data = await api.get(path);
      if (request === latest.current) setState({ path, data });
    } catch (error) {
      if (request === latest.current) {
        // What was already shown for this route stays on screen
        setState((current) => ({
          path,
          data: current.path === path ? current.data : undefined,
          error,
        }));
      }
      throw error;
    }
  }, [path]);

  useEffect(() => {
    // The error is kept in the state
    reload().catch(() => {});
  }, [reload]);

  // While another route loads, nothing from the previous one is returned
  const current = state.path === path ? state : {};

  return { data: current.data, error: current.error, reload };
}
