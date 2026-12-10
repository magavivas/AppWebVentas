import { useState } from "react";
import "./ProductGallery.css";

function ProductGallery({ images = [], productName }) {
  // si el usuario toca otra miniatura, la imagen grande cambia.
  // Se guarda la posición (y no la ruta) para que funcione aunque se repita una imagen.
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (images.length === 0) {
    return (
      <section className="product-gallery">
        <div
          className="product-gallery__main"
          role="img"
          aria-label={`${productName} (sin imagen)`}
        />
      </section>
    );
  }

  const selectedImage = images[selectedIndex] ?? images[0];

  return (
    <section className="product-gallery">
      <img className="product-gallery__main" src={selectedImage} alt={productName} />

      <div className="product-gallery__thumbs">
        {images.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => setSelectedIndex(index)}
            aria-label={`Ver imagen ${index + 1} de ${images.length}`}
            aria-pressed={index === selectedIndex}
          >
            <img src={image} alt="" />
          </button>
        ))}
      </div>
    </section>
  );
}

export default ProductGallery;
