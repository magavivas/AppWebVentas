import { useState } from "react";
import { api } from "./api";
import { moveCategory, nextDisplayOrder } from "./categoryOrder";
import LoadError from "./LoadError";
import useResource from "./useResource";

const NAME_ERRORS = {
  400: "El nombre tiene que tener letras o números.",
  409: "Ya existe una categoría con ese nombre.",
};

const DELETE_ERRORS = {
  409: "La categoría tiene productos. Ocultala en lugar de eliminarla.",
};

function productsText(count) {
  return count === 1 ? "1 producto" : `${count} productos`;
}

function CategoryRow({ category, index, total, isBusy, run, move }) {
  // "view" | "rename" | "delete"
  const [mode, setMode] = useState("view");
  const [name, setName] = useState(category.name);

  const path = `/categories/${category.id}`;

  async function rename(event) {
    event.preventDefault();
    const saved = await run(() => api.patch(path, { name }), NAME_ERRORS);
    if (saved) setMode("view");
  }

  return (
    <li className="admin-item">
      {mode === "rename" ? (
        <form className="admin-inline" onSubmit={rename}>
          <input
            aria-label="Nuevo nombre"
            autoFocus
            required
            maxLength={60}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <button className="admin-btn admin-btn--primary" type="submit" disabled={isBusy}>
            Guardar
          </button>
          <button
            className="admin-btn admin-btn--secondary admin-btn--small"
            type="button"
            onClick={() => setMode("view")}
          >
            Cancelar
          </button>
        </form>
      ) : (
        <>
          <div className="admin-item__title">
            <div>
              <strong>{category.name}</strong>
              <span>
                {productsText(category.productCount)}
                {!category.active && " · Oculta en la tienda"}
              </span>
            </div>
            <div className="admin-arrows">
              <button
                type="button"
                aria-label={`Subir ${category.name}`}
                disabled={isBusy || index === 0}
                onClick={() => move(index, -1)}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Bajar ${category.name}`}
                disabled={isBusy || index === total - 1}
                onClick={() => move(index, 1)}
              >
                ↓
              </button>
            </div>
          </div>

          {mode === "delete" ? (
            <div className="admin-actions">
              <span>¿Eliminar “{category.name}”?</span>
              <button
                className="admin-btn admin-btn--danger-solid admin-btn--small"
                type="button"
                disabled={isBusy}
                onClick={() => run(() => api.delete(path), DELETE_ERRORS)}
              >
                Sí, eliminar
              </button>
              <button
                className="admin-btn admin-btn--secondary admin-btn--small"
                type="button"
                onClick={() => setMode("view")}
              >
                No
              </button>
            </div>
          ) : (
            <div className="admin-actions">
              <button
                className="admin-btn admin-btn--quiet admin-btn--small"
                type="button"
                onClick={() => {
                  setName(category.name);
                  setMode("rename");
                }}
              >
                Renombrar
              </button>
              <button
                className="admin-btn admin-btn--quiet admin-btn--small"
                type="button"
                disabled={isBusy}
                onClick={() =>
                  run(() => api.patch(path, { active: !category.active }))
                }
              >
                {category.active ? "Ocultar" : "Mostrar"}
              </button>
              {category.productCount === 0 && (
                <button
                  className="admin-btn admin-btn--danger admin-btn--small"
                  type="button"
                  onClick={() => setMode("delete")}
                >
                  Eliminar
                </button>
              )}
            </div>
          )}
        </>
      )}
    </li>
  );
}

function Categories() {
  const { data: categories, error: loadError, reload } =
    useResource("/admin/categories");
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  // Runs a change and refreshes the list, whether it worked or not
  async function run(change, messages = {}) {
    setIsBusy(true);
    setError("");
    try {
      await change();
      return true;
    } catch (failure) {
      setError(messages[failure.status] ?? failure.message);
      return false;
    } finally {
      await reload().catch(() => {});
      setIsBusy(false);
    }
  }

  async function create(event) {
    event.preventDefault();
    const created = await run(
      () =>
        api.post("/categories", {
          name: newName,
          displayOrder: nextDisplayOrder(categories),
        }),
      NAME_ERRORS,
    );
    if (created) setNewName("");
  }

  function move(index, offset) {
    run(async () => {
      for (const { id, displayOrder } of moveCategory(
        categories,
        index,
        offset,
      )) {
        await api.patch(`/categories/${id}`, { displayOrder });
      }
    });
  }

  if (!categories) {
    return loadError ? (
      <LoadError error={loadError} onRetry={reload} />
    ) : (
      <p className="admin-loading">Cargando…</p>
    );
  }

  return (
    <>
      <h1>Categorías</h1>

      <form className="admin-inline" onSubmit={create}>
        <input
          aria-label="Nombre de la nueva categoría"
          placeholder="Nueva categoría"
          required
          maxLength={60}
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
        />
        <button className="admin-btn admin-btn--primary" type="submit" disabled={isBusy}>
          Agregar
        </button>
      </form>

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {categories.length === 0 ? (
        <p>Todavía no hay categorías. Agregá la primera.</p>
      ) : (
        <ul className="admin-list">
          {categories.map((category, index) => (
            <CategoryRow
              key={category.id}
              category={category}
              index={index}
              total={categories.length}
              isBusy={isBusy}
              run={run}
              move={move}
            />
          ))}
        </ul>
      )}
    </>
  );
}

export default Categories;
