import { Link } from "react-router-dom";
import { categoryPath } from "../../utils/storeLinks";
import "./Categories.css";

function Categories({ categories = [] }) {
  return (
    <section className="categories">
      <h2 className="section-title">Categorías</h2>

      <nav className="categories__list" aria-label="Categorías">
        {categories.map((category) => (
          <Link key={category.slug} to={categoryPath(category.slug)}>
            {category.name}
          </Link>
        ))}
      </nav>
    </section>
  );
}

export default Categories;
