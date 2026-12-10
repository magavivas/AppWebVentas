import { useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import SidebarMenu from "./components/SidebarMenu/SidebarMenu";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
import Home from "./pages/Home/Home";
import ProductDetail from "./pages/ProductDetail/ProductDetail";
import Cart from "./pages/Cart/Cart";
import useCart from "./hooks/useCart";
import { getCategories } from "./services/catalog";

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const {
    cartItems,
    cartTotal,
    cartItemsCount,
    addToCart,
    removeFromCart,
    clearCart,
  } = useCart();

  const categories = getCategories();

  function handleSearchChange(event) {
    setSearchTerm(event.target.value);
  }

  // Searching from another page (detail, cart) goes back to the catalog
  // so the results are visible.
  function handleSearchSubmit(event) {
    event.preventDefault();

    if (location.pathname !== "/") {
      navigate("/");
    }
  }

  return (
    <>
      <ScrollToTop />

      <Navbar
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
        cartItemsCount={cartItemsCount}
        onOpenMenu={() => setIsOpen(true)}
      />

      <SidebarMenu
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        categories={categories}
      />

      <Routes>
        {/* The selected category lives in the URL (?categoria=) */}
        <Route path="/" element={<Home searchTerm={searchTerm} />} />

        <Route
          path="/producto/:id"
          element={<ProductDetail onAddToCart={addToCart} />}
        />

        <Route
          path="/carrito"
          element={
            <Cart
              cartItems={cartItems}
              cartTotal={cartTotal}
              onRemoveFromCart={removeFromCart}
              onClearCart={clearCart}
            />
          }
        />

        {/* Unknown addresses redirect home instead of showing an empty page. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
