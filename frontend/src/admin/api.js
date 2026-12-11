import { createApiClient } from "./apiClient";
import { expireSession, getToken } from "./auth";

export const api = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL,
  getToken,
  onUnauthorized: expireSession,
});
