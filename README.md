En src/data/productos.js Tengo los datos de todos los productos (por ahora jean)

ProductCard existe para mostrar UN producto individual.

ProductCatalog --> muestra la lista completa de productos, recorriendo el
                   array que después vendrá desde productos.js



ProductDetail --> contiene los componentes:
            ProductGallery -> sólo muestra imágenes
            SizeSelector -> selección de talles
            QuantitySelector -> cantidad elegida


Hook useCart --> porque el carrito se debe ver desde:
                    Home (el número del carrito en el Navbar)
                    ProductDetail (cuando agregás un producto)
                    Cart (para mostrar todos los productos)

