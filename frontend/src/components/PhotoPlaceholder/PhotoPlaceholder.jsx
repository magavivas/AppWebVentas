import Icon from "../Icon/Icon";
import "./PhotoPlaceholder.css";

function PhotoPlaceholder({ label }) {
  return (
    <div className="photo-placeholder" role="img" aria-label={label}>
      <Icon name="camera" />
      <span aria-hidden="true">Foto pendiente</span>
    </div>
  );
}

export default PhotoPlaceholder;
