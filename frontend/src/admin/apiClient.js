// Calls to the API as the logged in administrator.

const MESSAGES = {
  0: "No pudimos conectarnos. Revisá tu internet e intentá de nuevo.",
  400: "Revisá los datos ingresados.",
  401: "Tu sesión venció. Volvé a ingresar.",
  403: "Tu usuario no tiene permiso para administrar la tienda.",
  404: "No encontramos lo que buscabas. Actualizá la página.",
  409: "No se puede hacer ese cambio.",
};

const DEFAULT_MESSAGE = "Algo salió mal. Intentá de nuevo en unos minutos.";

export class ApiError extends Error {
  // `message` is ready to show to the owner; `details` is what the API said
  constructor(status, details) {
    super(MESSAGES[status] ?? DEFAULT_MESSAGE);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function createApiClient({
  baseUrl,
  getToken,
  onUnauthorized,
  fetchImpl = (...args) => fetch(...args),
}) {
  async function request(method, path, body) {
    const token = await getToken();
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";

    let response;
    try {
      response = await fetchImpl(baseUrl + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError(0);
    }

    if (response.status === 204) return null;

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401) onUnauthorized();
      throw new ApiError(response.status, data?.message);
    }
    return data;
  }

  return {
    get: (path) => request("GET", path),
    post: (path, body) => request("POST", path, body),
    patch: (path, body) => request("PATCH", path, body),
    delete: (path) => request("DELETE", path),
  };
}
