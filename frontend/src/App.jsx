import { lazy, Suspense, useState } from "react";
import { Navigate, Route, Routes, useSearchParams } from "react-router-dom";
import CatalogProvider from "./components/CatalogProvider/CatalogProvider";
import CartDrawer from "./components/CartDrawer/CartDrawer";
import Footer from "./components/Footer/Footer";
import Navbar from "./components/Navbar/Navbar";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
import SidebarMenu from "./components/SidebarMenu/SidebarMenu";
import useCart from "./hooks/useCart";
import useCatalog from "./hooks/useCatalog";
import Catalog from "./pages/Catalog/Catalog";
import Help from "./pages/Help/Help";
import Home from "./pages/Home/Home";
import ProductDetail from "./pages/ProductDetail/ProductDetail";
import { normalizeText } from "./utils/normalizeText";
import { categoryPath } from "./utils/storeLinks";

// Downloaded only when opened, so customers never load the panel
const AdminApp = lazy(() => import("./admin/AdminApp"));

// Links shared before the redesign looked like /?categoria=Jeans.
function HomeRoute() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("categoria");

  return category ? (
    <Navigate to={categoryPath(encodeURIComponent(normalizeText(category)))} replace />
  ) : (
    <Home />
  );
}

// The store, with its menu, cart and footer
function Store() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { getCategories, getProducts, status } = useCatalog();

  const {
    cartItems,
    cartTotal,
    cartItemsCount,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    notices,
    dismissNotices,
  } = useCart(status === "ready" ? getProducts() : null);

  // The cart opens to confirm what was just added.
  function handleAddToCart(item) {
    addToCart(item);
    setIsCartOpen(true);
  }

  return (
    <>
      <Navbar
        cartItemsCount={cartItemsCount}
        onOpenMenu={() => setIsMenuOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <SidebarMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        categories={getCategories()}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        cartTotal={cartTotal}
        cartItemsCount={cartItemsCount}
        onUpdateQuantity={updateQuantity}
        onRemoveFromCart={removeFromCart}
        onClearCart={clearCart}
        notices={notices}
        onDismissNotices={dismissNotices}
      />

      <Routes>
        <Route path="/" element={<HomeRoute />} />
        {/* The selected category lives in the URL (?categoria=) */}
        <Route path="/tienda" element={<Catalog />} />
        <Route path="/novedades" element={<Catalog onlyNew />} />
        <Route
          path="/producto/:id"
          element={<ProductDetail onAddToCart={handleAddToCart} />}
        />
        <Route path="/ayuda" element={<Help />} />

        {/* Unknown addresses redirect home instead of showing an empty page. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Footer />
    </>
  );
}

function App() {
  return (
    <>
      <ScrollToTop />

      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <CatalogProvider>
              <Store />
            </CatalogProvider>
          }
        />
      </Routes>
    </>
  );
}

export default App;
