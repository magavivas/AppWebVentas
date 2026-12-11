import { useEffect, useRef } from "react";
import "./Drawer.css";

// Side panel built on <dialog>, which handles focus and the Escape key.
function Drawer({ isOpen, onClose, side = "right", label, children }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  // The content covers the panel, so a click on the dialog itself is a click
  // on the dark background.
  function handleClick(event) {
    if (event.target === dialogRef.current) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className={`drawer drawer--${side}`}
      aria-label={label}
      onClose={onClose}
      onClick={handleClick}
    >
      <div className="drawer__content">{children}</div>
    </dialog>
  );
}

export default Drawer;
