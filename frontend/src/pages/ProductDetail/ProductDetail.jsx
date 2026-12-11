import { useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import CatalogGate from "../../components/CatalogGate/CatalogGate";
import Icon from "../../components/Icon/Icon";
import ProductGallery from "../../components/ProductGallery/ProductGallery";
import ProductRail from "../../components/ProductRail/ProductRail";
import QuantitySelector from "../../components/QuantitySelector/QuantitySelector";
import SizeSelector from "../../components/SizeSelector/SizeSelector";
import { buildWhatsAppUrl } from "../../config/store";
import useCatalog from "../../hooks/useCatalog";
import { isSoldOut } from "../../services/catalog";
import { formatPrice } from "../../utils/formatPrice";
import { categoryPath } from "../../utils/storeLinks";
import SizeGuide from "./SizeGuide";
import "./ProductDetail.css";

function ProductPage({ onAddToCart }) {
  const { id } = useParams();
  const { getProductById } = useCatalog();
  const product = getProductById(id);

  if (!product) {
    return (
      <main className="product-detail__missing">
        <h1>Producto no encontrado</h1>
        <Link className="button" to="/tienda">
          Ir a la tienda
        </Link>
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
  const { getCategory, getSimilarProducts } = useCatalog();

  // A single size in stock comes already selected.
  const onlySize =
    product.variants.length === 1 && product.variants[0].stock > 0
      ? product.variants[0].size
      : "";

  const [selectedSize, setSelectedSize] = useState(onlySize);
  const [quantity, setQuantity] = useState(1);
  const [showSizeError, setShowSizeError] = useState(false);
  const sizeRef = useRef(null);

  const soldOut = isSoldOut(product);
  const category = getCategory(product.category);

  function handleSelectSize(size) {
    setSelectedSize(size);
    setShowSizeError(false);
  }

  function handleAddToCart() {
    if (!selectedSize) {
      setShowSizeError(true);
      sizeRef.current.scrollIntoView({ block: "center" });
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
  }

  const consultMessage = `Hola! Quería consultar por ${product.name}${
    selectedSize ? ` en talle ${selectedSize}` : ""
  }.`;

  return (
    <main className="product-detail">
      <p className="wrap breadcrumb product-detail__breadcrumb">
        <Link to="/">Inicio</Link> /{" "}
        {category && (
          <>
            <Link to={categoryPath(category.slug)}>{category.name}</Link> /{" "}
          </>
        )}
        {product.name}
      </p>

      <div className="wrap product-detail__main">
        <ProductGallery images={product.images} productName={product.name} />

        <section className="product-detail__info">
          <h1>{product.name}</h1>
          <p className="product-detail__price">{formatPrice(product.price)}</p>

          {product.color && (
            <p className="product-detail__color">
              Color <span>{product.color}</span>
            </p>
          )}

          <div ref={sizeRef}>
            <SizeSelector
              variants={product.variants}
              selectedSize={selectedSize}
              onSelectSize={handleSelectSize}
            />
          </div>

          <div className="product-detail__buy">
            <QuantitySelector quantity={quantity} onChangeQuantity={setQuantity} />
            <button
              className="button"
              type="button"
              onClick={handleAddToCart}
              disabled={soldOut}
            >
              {soldOut ? "Sin stock" : "Agregar al carrito"}
            </button>
          </div>

          {showSizeError ? (
            <p className="product-detail__hint product-detail__hint--error" role="alert">
              Elegí un talle para continuar
            </p>
          ) : (
            selectedSize && (
              <p className="product-detail__hint">
                Subtotal {formatPrice(product.price * quantity)}
              </p>
            )
          )}

          <a
            className="button button--outline"
            href={buildWhatsAppUrl(consultMessage)}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="chat" />
            Consultar por WhatsApp
          </a>

          <div className="accordion">
            {product.description && (
              <details open>
                <summary>Descripción</summary>
                <p>{product.description}</p>
              </details>
            )}
            <details>
              <summary>Guía de talles</summary>
              <SizeGuide />
            </details>
          </div>
        </section>
      </div>

      <h2 className="section-title">Productos similares</h2>
      <div className="product-detail__similar">
        <ProductRail
          products={getSimilarProducts(product)}
          label="Productos similares"
        />
      </div>

      {/* Phones keep the buy button always at hand. */}
      <div className="product-detail__sticky">
        <div>
          <b>{formatPrice(product.price)}</b>
          <small>{selectedSize ? `Talle ${selectedSize}` : "Elegí talle"}</small>
        </div>
        <button
          className="button"
          type="button"
          onClick={handleAddToCart}
          disabled={soldOut}
        >
          {soldOut ? "Sin stock" : "Agregar"}
        </button>
      </div>
    </main>
  );
}

function ProductDetail({ onAddToCart }) {
  return (
    <CatalogGate>
      <ProductPage onAddToCart={onAddToCart} />
    </CatalogGate>
  );
}

export default ProductDetail;
