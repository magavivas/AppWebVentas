import { Link } from "react-router-dom";
import { STORE_NAME } from "../../config/store";
import "./Logo.css";

function Logo({ className = "", onClick }) {
  return (
    <Link
      className={`logo ${className}`}
      to="/"
      onClick={onClick}
      aria-label={`${STORE_NAME}, inicio`}
    >
      {/* The name of the brand, drawn from its logo in the color of the text */}
      <span className="logo__mark" aria-hidden="true" />
      <small>store</small>
    </Link>
  );
}

export default Logo;
