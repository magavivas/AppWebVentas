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
      <b>MALVA</b>
      <small>store</small>
    </Link>
  );
}

export default Logo;
