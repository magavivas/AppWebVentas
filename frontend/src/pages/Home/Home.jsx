import { useSearchParams } from "react-router-dom";
import Categories from "../../components/Categories/Categories";
import ProductCatalog from "../../components/ProductCatalog/ProductCatalog";
import { getCategories, getProducts } from "../../services/catalog";
import "./Home.css";

const ALL_CATEGORIES = "Todas";

// searchTerm: text typed by the user
function Home({ searchTerm }) {
  // The selected category is stored in the URL (?categoria=Jeans), so the
  // filter, the active button and shared links always match.
  const [searchParams, setSearchParams] = useSearchParams();

  const products = getProducts();
  const categories = getCategories();

  // An unknown category in the URL shows everything.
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
    // filter by search text
    const matchesSearch = product.name
      .toLowerCase()
      .includes(normalizedSearch);

    // filter by selected category
    const matchesCategory =
      activeCategory === ALL_CATEGORIES || product.category === activeCategory;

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
