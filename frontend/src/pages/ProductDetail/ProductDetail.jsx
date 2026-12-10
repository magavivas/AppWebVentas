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

  // The key makes React remount the content when switching products, so size,
  // quantity, image and messages reset.
  return (
    <ProductDetailContent
      key={product.id}
      product={product}
      onAddToCart={onAddToCart}
    />
  );
}

function ProductDetailContent({ product, onAddToCart }) {
  // selected size
  const [selectedSize, setSelectedSize] = useState("");
  // selected quantity
  const [quantity, setQuantity] = useState(1);
  // message for the user: { type: "error" | "success", text }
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
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
      size: selectedSize,
      quantity,
    });

    setFeedback({
      type: "success",
      text: `Agregaste ${quantity} ${quantity === 1 ? "unidad" : "unidades"} (talle ${selectedSize}) al carrito.`,
    });
  }

  return (
    <main className="product-detail">
      <ProductGallery images={product.images} productName={product.name} />

      <section className="product-detail__info">
        <p className="product-detail__category">{product.category}</p>
        <h1>{product.name}</h1>
        <p className="product-detail__price">{formatPrice(product.price)}</p>
        <p className="product-detail__description">{product.description}</p>

        <SizeSelector
          sizes={product.sizes} // available sizes
          selectedSize={selectedSize} // current value
          onSelectSize={handleSelectSize} // updates the value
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
