import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "./api";
import { ACTIONS, EXPLANATIONS, missingToPublish } from "./statusRules";

// Publish, hide, archive and delete. They act on what is saved, so they wait
// until the changes of the form are saved.
function ProductStatus({ productId, initialStatus, hasUnsavedChanges }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState(initialStatus);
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
      setStatus(next);
    });

  const remove = () =>
    run(async () => {
      await api.delete(`/products/${productId}`);
      navigate("/admin/productos", { replace: true });
    });

  return (
    <section className="admin-publish" aria-label="Estado del producto">
      <p>
        <strong>{EXPLANATIONS[status]}</strong>
      </p>

      <div className="admin-publish__buttons">
        {ACTIONS[status].map((action, index) => (
          <button
            key={action.status}
            className={index === 0 ? "admin-btn admin-btn--primary" : "admin-btn admin-btn--secondary"}
            type="button"
            disabled={isDisabled}
            onClick={() => changeTo(action.status)}
          >
            {action.label}
          </button>
        ))}
      </div>

      {hasUnsavedChanges && <p>Guardá los cambios antes de usar estos botones.</p>}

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
              Eliminar producto
            </button>
          </div>
        ))}
    </section>
  );
}

export default ProductStatus;
