import { useEffect, useState } from "react";
import { api } from "./api";
import { supabase } from "./auth";

// "loading" | "signedOut" | "forbidden" | "error" | "ready"
export default function useAdminAccess() {
  // undefined until Supabase says whether there is a saved session
  const [userId, setUserId] = useState(undefined);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({});

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const check = `${userId}:${attempt}`;

  // The API decides who is the administrator
  useEffect(() => {
    if (!userId) return;
    let ignore = false;

    api
      .get("/admin/categories")
      .then(() => "ready")
      .catch((error) => (error.status === 403 ? "forbidden" : "error"))
      .then((status) => {
        if (!ignore) setResult({ check, status });
      });

    return () => {
      ignore = true;
    };
  }, [userId, check]);

  let status = result.check === check ? result.status : "loading";
  if (userId === null) status = "signedOut";

  return { status, retry: () => setAttempt((value) => value + 1) };
}
