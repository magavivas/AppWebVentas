Sprint 0 — Auditoría y preparación
Primero

- Revisar el frontend actual.
- Identificar componentes, datos y funcionalidades.
- Entender el carrito y WhatsApp.
- Definir el modelo definitivo de productos.
- Preparar la rama de trabajo.
Resultado: sabemos qué tenemos y qué vamos a construir.

Sprint 1 — Base del backend y base de datos
- Crear proyecto NestJS.
- Configurar Supabase y PostgreSQL.
- Configurar Prisma.
- Crear modelos: Product, Category, ProductImage y ProductVariant.
- Crear primera migración.
- Configurar Swagger y validaciones.
Resultado: backend conectado a la base de datos.

Sprint 2 — Gestión del catálogo (API)
- Crear productos.
- Editar productos.
- Consultar productos.
- Eliminar o archivar productos.
- Gestionar categorías.
- Gestionar talles y stock.
- Consultar catálogo público con filtros.
Resultado: podemos administrar el catálogo mediante la API.

Sprint 3 — Seguridad e imágenes
- Integrar Supabase Auth.
- Crear Guard de autenticación.
- Restringir operaciones a la administradora.
- Configurar Supabase Storage.
- Implementar subida de imágenes.
- Implementar eliminación y registro de imágenes.
Resultado: API protegida y almacenamiento funcionando.

Sprint 4 — Panel de administración
- Crear login.
- Crear dashboard.
- Listar productos.
- Crear y editar productos.
- Subir y ordenar imágenes.
- Administrar categorías.
- Administrar talles y stock.
- Publicar y ocultar productos.
- Editar la portada del inicio.
Resultado: la dueña puede administrar la tienda desde una interfaz.

Sprint 5 — Conectar la tienda existente
- Conectar React con la API.
- Reemplazar los productos locales por los de PostgreSQL.
- Adaptar las imágenes.
- Adaptar talles y disponibilidad.
- Aplicar el diseño del prototipo (docs/prototipo.html).
- Mantener el carrito.
- Mantener el checkout por WhatsApp.
- Verificar que los cambios del panel se reflejen en la tienda.
Resultado: la tienda funciona con datos reales.

Sprint 6 — Pruebas y publicación
- Probar los flujos completos.
- Probar permisos y seguridad.
- Corregir errores.
- Configurar variables de producción.
- Publicar backend en Render.
- Publicar frontend en Vercel.
- Verificar todo en producción.
Resultado: Malva Store full-stack funcionando online.