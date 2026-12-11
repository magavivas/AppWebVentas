import { useEffect } from "react";

const SECONDS_VISIBLE = 3.5;

// A short notice at the bottom of the screen that goes away by itself
function Toast({ message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, SECONDS_VISIBLE * 1000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  return (
    <p className="admin-toast" role="status">
      {message}
    </p>
  );
}

export default Toast;
