// Session of the administrator, handled by Supabase Auth. Only the publishable
// key is used here: it is public.
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isAuthConfigured = Boolean(
  url && key && import.meta.env.VITE_API_URL,
);

export const supabase = isAuthConfigured ? createClient(url, key) : null;

let expired = false;

export const hasSessionExpired = () => expired;

export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (!error) {
    expired = false;
    return;
  }
  throw new Error(
    error.code === "invalid_credentials"
      ? "El correo o la contraseña no son correctos."
      : "No pudimos iniciar sesión. Intentá de nuevo en unos minutos.",
  );
}

// "local" closes the session of this device only
export const signOut = () => supabase.auth.signOut({ scope: "local" });

export function expireSession() {
  expired = true;
  signOut();
}

export async function getToken() {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
