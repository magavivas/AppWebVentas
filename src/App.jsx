import { useState } from "react";
import { Routes, Route, useSearchParams } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import SidebarMenu from "./components/SidebarMenu/SidebarMenu";
import Home from "./pages/Home/Home";
import ProductDetail from "./pages/ProductDetail/ProductDetail";
import Cart from "./pages/Cart/Cart";
import useCart from "./hooks/useCart";
import { productos } from "./data/productos";

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [searchParams] = useSearchParams(); // para las categorias dentro del menu hamburguesa (SideBarMenu)

  const {
    cartItems,
    cartTotal,
    cartItemsCount,
    addToCart,
    removeFromCart,
  } = useCart();

  const categories = [...new Set(productos.map((product) => product.categoria))];

  function handleSearchChange(event) {
    setSearchTerm(event.target.value);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
  }
  
  return (
    <>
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
        <Route path="/" element={
          <Home
            searchTerm={searchTerm}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        } />


        <Route path="/producto/:id" element={
          <ProductDetail onAddToCart={addToCart}/>

        }/>
        
         <Route
          path="/carrito"
          element={
            <Cart
              cartItems={cartItems}
              cartTotal={cartTotal}
              onRemoveFromCart={removeFromCart}
            />
          } />
      </Routes>
    </>
  );
}

export default App;