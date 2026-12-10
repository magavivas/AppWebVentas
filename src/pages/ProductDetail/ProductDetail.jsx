import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { getProductById } from "../../services/catalog";
import { formatPrice } from "../../utils/formatPrice";
import ProductGallery from "../../components/ProductGallery/ProductGallery";
import SizeSelector from "../../components/SizeSelector/SizeSelector";
import QuantitySelector from "../../components/QuantitySelector/QuantitySelector";
import "./ProductDetail.css";

function ProductDetail({ onAddToCart }) {
  const { id } = useParams();
  const product = getProductById(id);

  if (!product) {
    return (
      <main className="product-detail product-detail--empty">
        <h1>Producto no encontrado</h1>
        <Link to="/">Volver al inicio</Link>
      </main>
    );
  }

  // La key hace que, al pasar de un producto a otro, React cree el contenido
  // desde cero: talle, cantidad, imagen y mensajes vuelven a su valor inicial.
  return (
    <ProductDetailContent
      key={product.id}
      product={product}
      onAddToCart={onAddToCart}
    />
  );
}

function ProductDetailContent({ product, onAddToCart }) {
  // para la elección del talle
  const [selectedSize, setSelectedSize] = useState("");
  // para la cantidad
  const [quantity, setQuantity] = useState(1);
  // mensaje para el usuario: { type: "error" | "success", text }
  const [feedback, setFeedback] = useState(null);

  function handleSelectSize(size) {
    setSelectedSize(size);
    setFeedback(null);
  }

  function handleChangeQuantity(newQuantity) {
    setQuantity(newQuantity);
    setFeedback(null);
  }

  function handleAddToCart() {
    if (!selectedSize) {
      setFeedback({
        type: "error",
        text: "Elegí un talle antes de agregar el producto.",
      });
      return;
    }

    onAddToCart({
      productId: product.id,
      nombre: product.nombre,
      precio: product.precio,
      imagen: product.imagenes[0] ?? "",
      talle: selectedSize,
      cantidad: quantity,
    });

    setFeedback({
      type: "success",
      text: `Agregaste ${quantity} ${quantity === 1 ? "unidad" : "unidades"} (talle ${selectedSize}) al carrito.`,
    });
  }

  return (
    <main className="product-detail">
      <ProductGallery images={product.imagenes} productName={product.nombre} />

      <section className="product-detail__info">
        <p className="product-detail__category">{product.categoria}</p>
        <h1>{product.nombre}</h1>
        <p className="product-detail__price">{formatPrice(product.precio)}</p>
        <p className="product-detail__description">{product.descripcion}</p>

        <SizeSelector
          sizes={product.talles} // Lista de los talles
          selectedSize={selectedSize} // Valor actual del estado
          onSelectSize={handleSelectSize} // Función que cambia el estado
        />

        <QuantitySelector
          quantity={quantity}
          onChangeQuantity={handleChangeQuantity}
        />

        <button
          className="product-detail__button"
          type="button"
          onClick={handleAddToCart}
        >
          Agregar al carrito
        </button>

        {feedback && (
          <p
            className={`product-detail__feedback product-detail__feedback--${feedback.type}`}
            role={feedback.type === "error" ? "alert" : "status"}
          >
            {feedback.text}{" "}
            {feedback.type === "success" && <Link to="/carrito">Ver carrito</Link>}
          </p>
        )}
      </section>
    </main>
  );
}

export default ProductDetail;
