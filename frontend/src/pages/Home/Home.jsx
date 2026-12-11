import { Link } from "react-router-dom";
import CatalogGate from "../../components/CatalogGate/CatalogGate";
import Categories from "../../components/Categories/Categories";
import PhotoPlaceholder from "../../components/PhotoPlaceholder/PhotoPlaceholder";
import ProductRail from "../../components/ProductRail/ProductRail";
import { EDITORIAL, HOME_BANNER } from "../../config/store";
import useCatalog from "../../hooks/useCatalog";
import { bannerPath } from "../../utils/storeLinks";
import "./Home.css";

// What depends on the catalog; the rest of the page does not wait for it
function HomeProducts() {
  const { getCategories, getNewProducts } = useCatalog();
  const newProducts = getNewProducts();
  const categories = getCategories();

  return (
    <>
      {newProducts.length > 0 && (
        <>
          <h2 className="section-title">Novedades</h2>
          <ProductRail products={newProducts} label="Novedades" />
          <div className="home__more">
            <Link to="/novedades">Ver todas las novedades</Link>
          </div>
        </>
      )}

      {categories.length > 0 && <Categories categories={categories} />}
    </>
  );
}

function Home() {
  return (
    <main>
      <section className={`banner ${HOME_BANNER.image ? "banner--photo" : ""}`}>
        {HOME_BANNER.image && <img src={HOME_BANNER.image} alt="" />}

        <div className="banner__text">
          <h1>{HOME_BANNER.title}</h1>
          <Link className="outline-link" to={bannerPath(HOME_BANNER.linkTarget)}>
            {HOME_BANNER.linkText}
          </Link>
        </div>
      </section>

      <CatalogGate>
        <HomeProducts />
      </CatalogGate>

      <section className="editorial">
        <div className="editorial__photo">
          {EDITORIAL.image ? (
            <img src={EDITORIAL.image} alt="" loading="lazy" />
          ) : (
            <PhotoPlaceholder label="Foto pendiente" />
          )}
        </div>

        <div className="editorial__text">
          <h2>
            {EDITORIAL.title} <em>{EDITORIAL.highlight}</em>
          </h2>
          <p>{EDITORIAL.text}</p>
          <Link className="outline-link" to="/tienda">
            {EDITORIAL.linkText}
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;
