import { useRef, useState } from "react";
import PhotoPlaceholder from "../PhotoPlaceholder/PhotoPlaceholder";
import "./ProductGallery.css";

// Thumbnails on large screens, swipe with dots on phones.
function ProductGallery({ images = [], productName }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const trackRef = useRef(null);

  if (images.length === 0) {
    return (
      <div className="gallery">
        <div className="gallery__slide gallery__slide--empty">
          <PhotoPlaceholder label={`${productName} (sin imagen)`} />
        </div>
      </div>
    );
  }

  function showImage(index) {
    const track = trackRef.current;
    track.scrollTo({ left: index * track.clientWidth });
  }

  function handleScroll() {
    const track = trackRef.current;
    setSelectedIndex(Math.round(track.scrollLeft / track.clientWidth));
  }

  return (
    <div className="gallery gallery--with-thumbs">
      <div className="gallery__thumbs">
        {images.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => showImage(index)}
            aria-label={`Ver imagen ${index + 1} de ${images.length}`}
            aria-pressed={index === selectedIndex}
          >
            <img src={image} alt="" />
          </button>
        ))}
      </div>

      <div className="gallery__track" ref={trackRef} onScroll={handleScroll}>
        {images.map((image, index) => (
          <img
            key={`${image}-${index}`}
            className="gallery__slide"
            src={image}
            alt={index === 0 ? productName : ""}
          />
        ))}
      </div>

      <div className="gallery__dots" aria-hidden="true">
        {images.map((image, index) => (
          <i key={`${image}-${index}`} data-active={index === selectedIndex} />
        ))}
      </div>
    </div>
  );
}

export default ProductGallery;
