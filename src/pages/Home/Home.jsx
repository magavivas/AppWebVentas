import { useSearchParams } from "react-router-dom";
import Categories from "../../components/Categories/Categories";
import ProductCatalog from "../../components/ProductCatalog/ProductCatalog";
import { getCategories, getProducts } from "../../services/catalog";
import "./Home.css";

const ALL_CATEGORIES = "Todas";

// searchTerm -> será el texto que escriba el usuario
function Home({ searchTerm }) {
  // La categoría seleccionada se guarda en la URL (?categoria=Jeans).
  // Así el filtro, el botón activo y los enlaces compartidos siempre coinciden.
  const [searchParams, setSearchParams] = useSearchParams();

  const products = getProducts();
  const categories = getCategories();

  // Si la URL trae una categoría que no existe, se muestran todas.
  const categoryFromUrl = searchParams.get("categoria");
  const activeCategory = categories.includes(categoryFromUrl)
    ? categoryFromUrl
    : ALL_CATEGORIES;

  function handleSelectCategory(category) {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);

      if (category === ALL_CATEGORIES) {
        nextParams.delete("categoria");
      } else {
        nextParams.set("categoria", category);
      }

      return nextParams;
    });
  }

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    // filtrar por ESCRITO
    const matchesSearch = product.nombre
      .toLowerCase()
      .includes(normalizedSearch);

    // filtrar por SELECCION
    const matchesCategory =
      activeCategory === ALL_CATEGORIES || product.categoria === activeCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="home">
      <Categories
        categories={categories}
        selectedCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
      />

      <ProductCatalog products={filteredProducts} />
    </main>
  );
}

export default Home;
