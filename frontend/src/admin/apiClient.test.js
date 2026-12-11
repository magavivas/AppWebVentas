import { describe, expect, it, vi } from "vitest";
import { createApiClient } from "./apiClient";

function setup(status, data) {
  const fetchImpl = vi.fn().mockResolvedValue({
    status,
    ok: status < 400,
    json: async () => data,
  });
  const onUnauthorized = vi.fn();
  const api = createApiClient({
    baseUrl: "http://api",
    getToken: async () => "token",
    onUnauthorized,
    fetchImpl,
  });
  return { api, fetchImpl, onUnauthorized };
}

describe("api client", () => {
  it("sends the token and the body as JSON", async () => {
    const { api, fetchImpl } = setup(201, { id: "1" });

    await expect(api.post("/categories", { name: "Jeans" })).resolves.toEqual({
      id: "1",
    });
    expect(fetchImpl).toHaveBeenCalledWith("http://api/categories", {
      method: "POST",
      headers: {
        Authorization: "Bearer token",
        "Content-Type": "application/json",
      },
      body: '{"name":"Jeans"}',
    });
  });

  it("accepts an answer without content", async () => {
    const { api } = setup(204);
    await expect(api.delete("/categories/1")).resolves.toBeNull();
  });

  it("ends the session on 401", async () => {
    const { api, onUnauthorized } = setup(401, {});

    await expect(api.get("/x")).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalled();
  });

  it("keeps the session on 403 and keeps what the API said", async () => {
    const { api, onUnauthorized } = setup(403, { message: "Not admin" });

    await expect(api.get("/x")).rejects.toMatchObject({
      status: 403,
      details: "Not admin",
    });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it("explains a connection failure", async () => {
    const api = createApiClient({
      baseUrl: "http://api",
      getToken: async () => null,
      onUnauthorized: vi.fn(),
      fetchImpl: vi.fn().mockRejectedValue(new TypeError("offline")),
    });

    await expect(api.get("/x")).rejects.toMatchObject({
      status: 0,
      message: expect.stringContaining("conectarnos"),
    });
  });
});
