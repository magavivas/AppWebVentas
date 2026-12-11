import { useEffect, useState } from "react";
import { api } from "./api";
import { uniqueColors } from "./productRules";
import { productsQuery } from "./productList";

async function fetchAllProducts() {
  const products = [];
  for (let page = 1; ; page++) {
    const data = await api.get(productsQuery({ page, limit: 50 }));
    products.push(...data.items);
    if (data.items.length === 0 || products.length >= data.total) {
      return products;
    }
  }
}

// Suggestions only: the form works the same if they cannot be loaded
export default function useColors() {
  const [colors, setColors] = useState([]);

  useEffect(() => {
    fetchAllProducts()
      .then((products) => setColors(uniqueColors(products)))
      .catch(() => {});
  }, []);

  return colors;
}
