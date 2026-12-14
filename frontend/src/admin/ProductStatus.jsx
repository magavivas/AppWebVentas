import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "./api";
import Icon from "../components/Icon/Icon";
import { ACTIONS, EXPLANATIONS, missingToPublish } from "./statusRules";

const ACTION_ICONS = {
  PUBLISHED: "upload",
  DRAFT: "edit-lines",
  ARCHIVED: "archive-down",
};

const STATE_TITLES = {
  DRAFT: "Borrador",
  PUBLISHED: "Publicado",
  ARCHIVED: "Archivado",
};

// Publish, hide, archive and delete. They act on what is saved, so they wait
// until the changes of the form are saved.
function ProductStatus({
  productId,
  status,
  onStatus,
  hasUnsavedChanges,
  lacking,
}) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [missing, setMissing] = useState([]);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const isDisabled = isBusy || hasUnsavedChanges;

  async function run(action) {
    setIsBusy(true);
    setError("");
    setMissing([]);
    try {
      await action();
    } catch (failure) {
      const problems = missingToPublish(failure);
      setMissing(problems);
      if (problems.length === 0) setError(failure.message);
    }
    setIsBusy(false);
  }

  const changeTo = (next) =>
    run(async () => {
      await api.patch(`/products/${productId}/status`, { status: next });
      onStatus(next);
    });

  const remove = () =>
    run(async () => {
      await api.delete(`/products/${productId}`);
      navigate("/admin/productos", { replace: true });
    });

  return (
    <div className="admin-publish">
      {status === "PUBLISHED" || lacking.length === 0 ? (
        <div
          className={`admin-note ${status === "DRAFT" ? "admin-note--ok" : ""}`}
        >
          <strong>
            {status === "DRAFT" ? "Listo para publicar" : STATE_TITLES[status]}
          </strong>
          <p>
            {status === "DRAFT"
              ? "Precio mayor a $0, categoría visible y talles completos."
              : EXPLANATIONS[status]}
          </p>
        </div>
      ) : (
        <div className="admin-note admin-note--warn">
          <strong>Falta para publicar</strong>
          <ul>
            {lacking.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="admin-publish__buttons">
        {ACTIONS[status].map((action, index) => (
          <button
            key={action.status}
            className={index === 0 ? "admin-btn admin-btn--primary" : "admin-btn admin-btn--secondary"}
            type="button"
            disabled={
              isDisabled ||
              (action.status === "PUBLISHED" && lacking.length > 0)
            }
            onClick={() => changeTo(action.status)}
          >
            <Icon name={ACTION_ICONS[action.status]} />
            {action.label}
          </button>
        ))}
      </div>

      {hasUnsavedChanges && (
        <p className="admin-publish__hint">
          Guardá los cambios antes de usar estos botones.
        </p>
      )}

      {missing.length > 0 && (
        <div className="admin-error" role="alert">
          Para publicarlo falta:
          <ul>
            {missing.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </div>
      )}
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {/* Only drafts can be deleted; the rest is archived */}
      {status === "DRAFT" ? (
        <h3 className="admin-danger-zone">Zona de borrado</h3>
      ) : (
        <p className="admin-publish__hint admin-publish__hint--delete">
          Solo se pueden eliminar los borradores. Para eliminar este producto,
          primero pasalo a borrador.
        </p>
      )}
      {status === "DRAFT" &&
        (isConfirming ? (
          <div className="admin-actions">
            <span>¿Eliminar para siempre, con sus fotos?</span>
            <button
              className="admin-btn admin-btn--danger-solid"
              type="button"
              disabled={isBusy}
              onClick={remove}
            >
              Sí, eliminar
            </button>
            <button
              className="admin-btn admin-btn--secondary"
              type="button"
              onClick={() => setIsConfirming(false)}
            >
              No
            </button>
          </div>
        ) : (
          <div className="admin-actions">
            <button
              className="admin-btn admin-btn--danger"
              type="button"
              onClick={() => setIsConfirming(true)}
            >
              <Icon name="trash" />
              Eliminar borrador
            </button>
          </div>
        ))}
    </div>
  );
}

export default ProductStatus;
