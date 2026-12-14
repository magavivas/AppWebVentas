import { describe, expect, it, vi } from "vitest";
import { saveProduct } from "./saveProduct";

// Records the requests and refuses the one given
function fakeApi(refused) {
  const calls = [];
  const send = (method) => async (path) => {
    calls.push(`${method} ${path}`);
    if (`${method} ${path}` === refused) throw new Error("refused");
    return { id: "new" };
  };
  return { calls, api: { post: send("POST"), patch: send("PATCH") } };
}

const form = (variants) => ({ product: { name: "Jean" }, variants });
const sizes = [{ size: "38", stock: 1 }];

describe("saveProduct", () => {
  it("creates the product before its sizes", async () => {
    const { calls, api } = fakeApi();
    const onCreated = vi.fn();

    await expect(
      saveProduct(api, undefined, form([]), onCreated),
    ).resolves.toBe("new");
    expect(onCreated).toHaveBeenCalledWith("new");
    expect(calls).toEqual(["POST /products", "PATCH /products/new/variants"]);
  });

  it("reports how much is done", async () => {
    const { api } = fakeApi();
    const onProgress = vi.fn();

    await saveProduct(api, "p1", form(sizes), undefined, onProgress);
    expect(onProgress.mock.calls.flat()).toEqual([0, 0.5, 1]);
  });

  it("saves nothing else when the data is refused", async () => {
    const { calls, api } = fakeApi("PATCH /products/p1");

    await expect(saveProduct(api, "p1", form(sizes))).rejects.toThrow();
    expect(calls).toEqual(["PATCH /products/p1"]);
  });

  it("says the data is saved even if the sizes fail", async () => {
    const { api } = fakeApi("PATCH /products/p1/variants");
    const onDataSaved = vi.fn();

    await expect(
      saveProduct(api, "p1", form(sizes), undefined, undefined, onDataSaved),
    ).rejects.toThrow();
    expect(onDataSaved).toHaveBeenCalled();
  });

  it("saves nothing else when removing every size is refused", async () => {
    const { calls, api } = fakeApi("PATCH /products/p1/variants");

    await expect(saveProduct(api, "p1", form([]))).rejects.toThrow();
    expect(calls).toEqual(["PATCH /products/p1/variants"]);
  });
});
