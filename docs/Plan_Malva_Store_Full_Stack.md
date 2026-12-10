# Plan de evolución de Malva Store a una aplicación full-stack

## 1. Objetivo del proyecto

El objetivo es evolucionar **Malva Store**, el sitio web de la tienda de
ropa, desde su implementación actual ---un frontend que muestra
productos y permite preparar una compra por WhatsApp--- hacia una
aplicación full-stack.

La razón principal para incorporar un backend es que la dueña de la
tienda pueda administrar el catálogo por su cuenta, sin tener que
modificar código ni depender de alguien que programe cada vez que
necesite:

-   Dar de alta un producto.
-   Editar el nombre, la descripción o el precio.
-   Subir, cambiar, ordenar o eliminar imágenes.
-   Administrar categorías.
-   Gestionar talles y stock.
-   Publicar, ocultar o archivar productos.

Los visitantes del sitio seguirán teniendo una experiencia de compra
sencilla: podrán consultar el catálogo, ver los detalles de los
productos, seleccionar talles y cantidades, armar el carrito y continuar
la compra mediante el flujo actual de WhatsApp.

**La primera versión no tendrá pagos online ni gestión automática de
pedidos.** El backend se incorpora principalmente para administrar el
catálogo y sus datos.

## 2. Estado actual del proyecto

-   Repositorio: `https://github.com/magavivas/AppWebVentas.git`
-   Sitio de demostración: `https://malva-store.vercel.app/`
-   Nombre de la tienda: **Malva Store**.
-   Rama conocida: `main`.
-   El repositorio tenía 12 commits al momento de la revisión.
-   Frontend desarrollado con React y Vite.
-   Utiliza React Router.
-   Actualmente no tiene backend ni base de datos propia para
    administrar el catálogo.
-   Los productos están definidos en `src/data/productos.js`.
-   El README documenta componentes y funcionalidades como:
    -   `ProductCard`
    -   `ProductCatalog`
    -   `ProductDetail`
    -   `ProductGallery`
    -   `SizeSelector`
    -   `QuantitySelector`
    -   `useCart`
-   El proyecto ya contempla catálogo, detalle de producto, galería de
    imágenes, selección de talle, selección de cantidad, carrito y
    checkout por WhatsApp.
-   El frontend está actualmente en la raíz del repositorio.

### Decisión importante sobre la estructura

No hay que mover automáticamente el frontend actual a una carpeta
`frontend/`. Primero hay que auditar la estructura real, las rutas, las
importaciones, la configuración de Vite y las dependencias.

La propuesta inicial más segura es conservar el frontend donde está y
agregar una carpeta `backend/` en la raíz. Una reorganización posterior
solo debería hacerse si la auditoría demuestra que aporta valor y que no
rompe el proyecto.

## 3. Arquitectura propuesta

Se propone una arquitectura con:

1.  **Frontend React:** tienda pública y panel privado de
    administración.
2.  **Backend NestJS:** API REST, lógica de negocio, validaciones y
    autorización.
3.  **Supabase PostgreSQL:** base de datos.
4.  **Supabase Auth:** autenticación de la administradora.
5.  **Supabase Storage:** almacenamiento de imágenes de productos.
6.  **Prisma:** acceso a la base de datos desde NestJS.

### Vista general

``` text
                         VISITANTES
                             |
                             v
                    FRONTEND REACT
                    Tienda pública
                    - Catálogo
                    - Detalle
                    - Carrito
                    - WhatsApp
                             |
                             | HTTP
                             v
                       BACKEND NESTJS
                         API REST
                    - Productos
                    - Categorías
                    - Variantes / stock
                    - Autenticación
                    - Autorización
                    - Almacenamiento
                         /       \
                        /         \
                       v           v
             SUPABASE POSTGRES   SUPABASE STORAGE
                  Prisma          Imágenes
                       ^
                       |
                 SUPABASE AUTH
              Identidad / JWT
                       ^
                       |
                 PANEL ADMIN
                 dentro de React
```

El frontend tendrá dos áreas:

-   **Tienda pública:** accesible para cualquier visitante.
-   **Panel de administración:** accesible únicamente para la
    administradora autenticada.

NestJS será el punto de entrada para las operaciones de negocio. React
no accederá directamente a la base de datos mediante Prisma ni tendrá
credenciales privadas.

## 4. Stack tecnológico

  -----------------------------------------------------------------------
  Área                    Tecnología              Responsabilidad
  ----------------------- ----------------------- -----------------------
  Frontend                React 19                Interfaz de la tienda y
                                                  del panel
                                                  administrativo

  Herramientas frontend   Vite 8                  Desarrollo y build

  Navegación              React Router 7          Rutas públicas y
                                                  privadas

  Lenguaje frontend       JavaScript,             Mantener el código
                          inicialmente            existente sin migración
                                                  forzada

  Backend                 NestJS + TypeScript     API REST y lógica de
                                                  negocio

  Base de datos           PostgreSQL en Supabase  Persistencia de
                                                  productos, categorías y
                                                  variantes

  ORM                     Prisma                  Modelado y acceso a
                                                  PostgreSQL

  Autenticación           Supabase Auth           Inicio de sesión de la
                                                  administradora

  Almacenamiento          Supabase Storage        Imágenes de productos

  Cliente HTTP            Axios                   Comunicación entre
                                                  React y NestJS

  Validación de DTO       class-validator +       Validación de entradas
                          class-transformer       del backend

  Documentación API       Swagger / OpenAPI       Documentación y
                                                  exploración de
                                                  endpoints

  Testing                 Jest + Supertest        Pruebas unitarias y de
                                                  integración

  Control de versiones    Git + GitHub            Historial y
                                                  colaboración

  Hosting frontend        Vercel                  Publicación de React

  Hosting backend         Render                  Publicación de NestJS
  -----------------------------------------------------------------------

### Decisiones sobre el stack

-   Se conserva el frontend en JavaScript por ahora. No es necesario
    migrarlo entero a TypeScript para incorporar el backend.
-   NestJS se utiliza para implementar la lógica de negocio y exponer
    una API.
-   Supabase aporta servicios administrados: PostgreSQL, Auth y Storage.
-   Prisma será utilizado desde el backend.
-   Axios será el cliente HTTP del frontend para consumir la API.
-   Swagger permitirá consultar los contratos de la API.
-   Jest y Supertest se utilizarán para verificar el comportamiento del
    backend.

## 5. Autenticación y seguridad

### 5.1. Inicio de sesión

La primera versión tendrá una sola cuenta administradora.

No se implementará registro público de usuarios ni cuentas para
clientes.

La cuenta administradora se creará manualmente desde Supabase Auth.
React permitirá iniciar sesión utilizando Supabase Auth.

Cuando la administradora inicie sesión:

1.  Supabase Auth autentica sus credenciales.
2.  El frontend recibe un JWT.
3.  React envía ese token al backend en el encabezado
    `Authorization: Bearer <token>`.
4.  NestJS valida el token.
5.  Un Guard protege las rutas administrativas.
6.  El backend verifica que el usuario autenticado esté autorizado para
    administrar la tienda.

### 5.2. Autorización inicial

Para comenzar, se puede utilizar una lista permitida con un único
identificador de usuario:

-   Variable de entorno: `ADMIN_USER_ID`.
-   NestJS valida el JWT y obtiene el identificador del usuario.
-   Las rutas administrativas solo aceptan solicitudes cuyo usuario
    coincida con el identificador configurado.

Esto evita incorporar desde el comienzo un sistema complejo de roles y
permisos que no se necesita para una tienda con una sola administradora.

Si en el futuro se agregan empleados u otros perfiles, se podrá
evolucionar hacia roles y permisos.

### 5.3. Responsabilidades de seguridad

-   Los endpoints públicos permiten consultar el catálogo publicado.
-   Los endpoints de escritura requieren autenticación y autorización.
-   El backend valida los datos recibidos; no confía en lo que envía el
    frontend.
-   El backend valida la firma, el emisor y el vencimiento del JWT.
-   Se configura CORS para permitir el origen del frontend.
-   Las credenciales privadas nunca se incluyen en React.
-   No se expone la contraseña de PostgreSQL ni una clave secreta de
    Supabase en el navegador.
-   Se validan los archivos antes de permitir su carga.
-   Se aplican restricciones de tamaño y tipo MIME a las imágenes.
-   Se utilizan claves foráneas, restricciones únicas e índices en la
    base de datos.

### 5.4. Consideración sobre Prisma y RLS

Como NestJS utilizará Prisma para conectarse directamente a PostgreSQL,
no hay que asumir que las políticas RLS de Supabase se aplicarán
automáticamente a todas las consultas de Prisma.

La autorización de las operaciones realizadas por Prisma debe imponerse
explícitamente desde NestJS.

Las políticas de Storage y los permisos de subida también deben
configurarse correctamente. Para las escrituras de imágenes se propone
utilizar URLs firmadas generadas por el backend.

### 5.5. Verificación del JWT

La validación del JWT debe realizarse en el backend, verificando su
firma y sus claims relevantes, como emisor y vencimiento. Se puede
utilizar el mecanismo de claves públicas/JWKS de Supabase junto con una
biblioteca adecuada, por ejemplo `jose`.

La implementación concreta debe ajustarse a la configuración vigente del
proyecto de Supabase y a la versión de sus claves.

## 6. Modelo de datos propuesto

El modelo inicial se centra en productos, categorías, imágenes y
variantes por talle.

### 6.1. Category

Representa una categoría de productos.

Campos propuestos:

  Campo            Descripción
  ---------------- -------------------------------------------
  `id`             Identificador
  `name`           Nombre de la categoría
  `slug`           Identificador legible para URLs o filtros
  `active`         Indica si la categoría está activa
  `displayOrder`   Orden de visualización

Las categorías podrán desactivarse sin eliminar los productos asociados.

### 6.2. Product

Representa un producto de la tienda.

Campos propuestos:

  Campo           Descripción
  --------------- -------------------------------------------
  `id`            Identificador
  `name`          Nombre del producto
  `description`   Descripción
  `price`         Precio almacenado como entero en centavos
  `categoryId`    Relación con la categoría
  `status`        Estado del producto

Estados propuestos:

-   `DRAFT`: producto en preparación, no visible públicamente.
-   `PUBLISHED`: producto publicado y visible en la tienda.
-   `ARCHIVED`: producto archivado, no disponible en el catálogo
    público.

El precio se almacenará como un entero en la unidad mínima de la moneda
para evitar problemas de precisión propios de los números decimales.

### 6.3. ProductImage

Representa una imagen asociada a un producto.

Campos propuestos:

  Campo           Descripción
  --------------- ---------------------------------------------
  `id`            Identificador
  `productId`     Producto al que pertenece
  `storagePath`   Ruta del archivo dentro de Supabase Storage
  `altText`       Texto alternativo
  `position`      Orden de la imagen en la galería
  `isPrimary`     Indica si es la imagen principal

Un producto podrá tener varias imágenes. Se podrá definir cuál es la
principal y en qué orden aparecen.

### 6.4. ProductVariant

Representa una variante de un producto, inicialmente asociada al talle.

Campos propuestos:

  Campo         Descripción
  ------------- ---------------------------
  `id`          Identificador
  `productId`   Producto al que pertenece
  `size`        Talle
  `stock`       Cantidad disponible

El stock se administrará por talle.

### 6.5. Relaciones principales

``` text
Category 1 -------- N Product
Product  1 -------- N ProductImage
Product  1 -------- N ProductVariant
```

### 6.6. Decisiones sobre el stock

El stock será informativo y se actualizará manualmente desde el panel
administrativo.

Como la compra continúa realizándose por WhatsApp y no hay un proceso de
pago u orden automática:

-   Agregar un producto al carrito no reserva stock.
-   Agregar un producto al carrito no descuenta stock.
-   El stock no se decrementa automáticamente al abrir WhatsApp.
-   Se puede validar la disponibilidad y el precio actuales antes de
    preparar el mensaje de WhatsApp.
-   La confirmación de la venta y el ajuste final del stock seguirán
    siendo manuales.

Esto evita implementar una falsa reserva de inventario sin contar con un
flujo real de pedidos.

## 7. Módulos del backend

La API se organizará en módulos de NestJS.

### 7.1. `auth`

Responsabilidades:

-   Validar los JWT de Supabase.
-   Identificar al usuario autenticado.
-   Proteger rutas privadas mediante Guards.
-   Comprobar que el usuario tenga permiso de administración.
-   Mantener separadas las rutas públicas y administrativas.

### 7.2. `products`

Responsabilidades:

-   Crear productos.
-   Consultar productos.
-   Modificar nombre, descripción y precio.
-   Asociar productos a categorías.
-   Gestionar imágenes asociadas.
-   Publicar, ocultar o archivar productos.
-   Consultar el catálogo público.
-   Consultar el detalle de un producto.
-   Filtrar, ordenar y paginar los resultados.

En la primera versión, las consultas públicas del catálogo pueden formar
parte del propio módulo de productos. No es necesario crear un módulo
`catalog` separado desde el comienzo.

### 7.3. `categories`

Responsabilidades:

-   Crear categorías.
-   Listar categorías.
-   Modificar categorías.
-   Cambiar el orden de visualización.
-   Activar o desactivar categorías.
-   Impedir la eliminación de una categoría que todavía tenga productos
    asociados, salvo que se defina explícitamente una operación segura
    para reasignarlos.

### 7.4. `inventory`

Responsabilidades:

-   Administrar las variantes por talle.
-   Actualizar el stock de cada talle.
-   Consultar la disponibilidad.
-   Indicar si un talle está agotado.
-   Mantener la información de stock asociada a cada producto.

El inventario será manual e informativo en esta etapa.

### 7.5. `storage`

Responsabilidades:

-   Generar URLs firmadas para subir imágenes.
-   Validar formato y tamaño de archivo.
-   Registrar en la base de datos las rutas de las imágenes.
-   Eliminar imágenes cuando corresponda.
-   Gestionar archivos huérfanos si una subida se completa pero falla el
    registro, o si se elimina un producto.
-   Mantener las operaciones de escritura protegidas para la
    administradora.

### 7.6. `database`

Responsabilidades:

-   Centralizar la configuración y conexión de Prisma.
-   Exponer el servicio de base de datos a los módulos.
-   Mantener una única configuración de acceso a PostgreSQL.

### 7.7. `common`

Puede contener elementos compartidos, por ejemplo:

-   Decoradores.
-   Guards compartidos.
-   Filtros de excepciones.
-   Pipes.
-   Utilidades comunes.
-   Tipos y constantes compartidas.

La estructura definitiva se ajustará luego de auditar el proyecto y
definir los contratos de la API.

## 8. Endpoints propuestos

Prefijo general:

``` text
/api/v1
```

Los contratos exactos, parámetros, cuerpos de petición, respuestas y
códigos HTTP se terminarán de definir durante la etapa de diseño de la
API.

### 8.1. Productos

  ------------------------------------------------------------------------------
  Método            Ruta                     Acceso            Propósito
  ----------------- ------------------------ ----------------- -----------------
  `GET`             `/products`              Público           Obtener productos
                                                               publicados

  `GET`             `/products/:id`          Público           Obtener el
                                                               detalle de un
                                                               producto

  `POST`            `/products`              Administradora    Crear un producto

  `PATCH`           `/products/:id`          Administradora    Modificar un
                                                               producto

  `PATCH`           `/products/:id/status`   Administradora    Cambiar el estado
                                                               del producto

  `DELETE`          `/products/:id`          Administradora    Eliminar un
                                                               producto, si se
                                                               decide permitirlo
  ------------------------------------------------------------------------------

### 8.2. Categorías

  -------------------------------------------------------------------------
  Método            Ruta                Acceso            Propósito
  ----------------- ------------------- ----------------- -----------------
  `GET`             `/categories`       Público           Consultar
                                                          categorías
                                                          disponibles

  `POST`            `/categories`       Administradora    Crear una
                                                          categoría

  `PATCH`           `/categories/:id`   Administradora    Modificar una
                                                          categoría

  `DELETE`          `/categories/:id`   Administradora    Eliminar una
                                                          categoría, con
                                                          validación de
                                                          relaciones
  -------------------------------------------------------------------------

### 8.3. Variantes e inventario

  --------------------------------------------------------------------------------
  Método            Ruta                       Acceso            Propósito
  ----------------- -------------------------- ----------------- -----------------
  `PATCH`           `/products/:id/variants`   Administradora    Administrar
                                                                 talles y stock de
                                                                 un producto

  --------------------------------------------------------------------------------

### 8.4. Almacenamiento

  -----------------------------------------------------------------------------
  Método            Ruta                    Acceso            Propósito
  ----------------- ----------------------- ----------------- -----------------
  `POST`            `/storage/upload-url`   Administradora    Solicitar una URL
                                                              firmada para
                                                              subir una imagen

  `DELETE`          `/storage/images/:id`   Administradora    Eliminar una
                                                              imagen
  -----------------------------------------------------------------------------

### 8.5. Administración y salud

  -------------------------------------------------------------------------
  Método            Ruta                Acceso            Propósito
  ----------------- ------------------- ----------------- -----------------
  `GET`             `/admin/products`   Administradora    Listar productos
                                                          para el panel,
                                                          incluidos
                                                          borradores y
                                                          archivados

  `GET`             `/health`           Público o según   Verificar que la
                                        configuración     API esté
                                                          funcionando
  -------------------------------------------------------------------------

La ruta administrativa de listado es distinta de la consulta pública: la
administradora necesita ver también productos que todavía no están
publicados.

## 9. Flujo de carga de imágenes

Las imágenes se almacenarán en Supabase Storage. Se propone que el
navegador no reciba credenciales secretas.

Flujo:

1.  La administradora selecciona una imagen desde el panel.
2.  React solicita al backend autorización para subirla.
3.  NestJS verifica que el usuario esté autenticado y autorizado.
4.  NestJS valida los datos necesarios y genera una URL firmada de
    subida.
5.  React utiliza esa URL para subir el archivo directamente a Supabase
    Storage.
6.  Una vez subida la imagen, React informa al backend que la operación
    terminó o el backend registra la información según el contrato
    definido.
7.  El backend guarda en PostgreSQL los metadatos y la ruta del archivo.
8.  La tienda pública obtiene la URL de lectura correspondiente para
    mostrar la imagen.

La URL firmada permite limitar la operación de subida sin exponer una
clave secreta al frontend.

### Consideraciones adicionales

-   Validar el tipo de archivo.
-   Limitar el tamaño máximo.
-   Generar rutas de almacenamiento controladas por el backend.
-   Evitar que el usuario pueda sobrescribir arbitrariamente imágenes
    ajenas.
-   Manejar subidas fallidas.
-   Manejar registros fallidos después de una subida exitosa.
-   Eliminar archivos huérfanos cuando corresponda.
-   Definir si el bucket será público para lectura o si se usarán URLs
    firmadas también para visualizar las imágenes.

Para una tienda pública, un bucket público de lectura puede ser
razonable porque las fotos de los productos deben poder verse sin
iniciar sesión. La escritura seguirá restringida mediante el flujo
autorizado.

## 10. Panel de administración en React

El panel se incorporará a la aplicación React existente. No hace falta
crear una aplicación frontend independiente en esta primera etapa.

### Funcionalidades

#### Inicio de sesión

-   Formulario de login.
-   Integración con Supabase Auth.
-   Manejo de sesión.
-   Protección de rutas administrativas.
-   Cierre de sesión.

#### Dashboard

-   Acceso a la administración del catálogo.
-   Accesos a productos y categorías.
-   Indicadores simples si resultan útiles, sin convertir esto en un
    sistema de estadísticas.

#### Productos

-   Listado de productos.
-   Búsqueda.
-   Filtros por categoría y estado.
-   Crear producto.
-   Editar producto.
-   Modificar precio.
-   Modificar nombre y descripción.
-   Administrar imágenes.
-   Ordenar imágenes.
-   Seleccionar imagen principal.
-   Administrar talles y stock.
-   Publicar, ocultar o archivar productos.
-   Vista previa del producto.

#### Categorías

-   Crear categorías.
-   Editar categorías.
-   Cambiar el orden.
-   Activar o desactivar categorías.

### Criterios de experiencia de uso

El panel debe poder ser utilizado por alguien que no programa.

Por eso debe incluir:

-   Formularios claros.
-   Etiquetas comprensibles.
-   Validaciones y mensajes de error útiles.
-   Indicadores de carga.
-   Confirmación antes de acciones destructivas.
-   Previsualización de imágenes.
-   Posibilidad de corregir datos antes de guardar.
-   Mensajes claros cuando una operación se completa o falla.

## 11. Integración con la tienda pública existente

La idea es conservar la experiencia actual y cambiar gradualmente el
origen de los datos.

### Elementos que se deben preservar

-   Home.
-   Navbar.
-   `ProductCatalog`.
-   `ProductCard`.
-   `ProductDetail`.
-   `ProductGallery`.
-   `SizeSelector`.
-   `QuantitySelector`.
-   `useCart`.
-   Carrito.
-   Flujo de compra por WhatsApp.

### Cambios previstos

  -------------------------------------------------------------------------
  Elemento                Situación actual          Evolución
  ----------------------- ------------------------- -----------------------
  Catálogo                Datos locales en          Consultar la API
                          `src/data/productos.js`   

  Detalle de producto     Datos locales             Obtener datos desde la
                                                    API

  Imágenes                Referencias locales o     Obtenerlas desde
                          actuales                  Supabase Storage

  Talles                  Datos definidos en        Consultar variantes de
                          frontend                  la API

  Stock                   Datos actuales del        Consultar
                          frontend, si existen      disponibilidad de la
                                                    API

  Carrito                 Estado del frontend       Mantenerlo en el
                                                    cliente

  WhatsApp                Flujo actual              Preservarlo y validar
                                                    datos actuales antes de
                                                    generar el mensaje
  -------------------------------------------------------------------------

### Migración gradual

No se debe borrar `src/data/productos.js` de entrada.

Primero se implementará la API y se verificará que entregue
correctamente el catálogo. Después se adaptará el frontend para
consumirla. El archivo local se retirará cuando ya no tenga consumidores
y la integración esté comprobada.

### Carrito y WhatsApp

El carrito puede seguir siendo completamente del lado del cliente.

Si todavía no está persistido, se puede considerar `localStorage` para
que no se pierda al recargar la página.

Antes de preparar el mensaje de WhatsApp, se puede consultar la
información actual del producto para comprobar:

-   Que el producto siga publicado.
-   Que el talle seleccionado siga disponible.
-   Que el precio no haya cambiado.

Esto evita enviar información desactualizada, aunque la compra siga
confirmándose manualmente por WhatsApp.

## 12. Estructura del repositorio propuesta

La estructura objetivo podría ser:

``` text
AppWebVentas/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── auth/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── inventory/
│   │   ├── storage/
│   │   ├── database/
│   │   ├── common/
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/
│   ├── package.json
│   └── ...
├── src/
│   ├── data/
│   ├── components/
│   ├── ...
├── public/
├── package.json
├── vite.config.js
├── README.md
└── ...
```

Esta estructura representa una propuesta de destino, no una instrucción
para mover ahora el frontend.

**Decisión inicial:** mantener el frontend en la raíz del repositorio y
crear `backend/` allí. La estructura real se revisará antes de tocar
carpetas o configuraciones existentes.

## 13. Variables de entorno

Los nombres definitivos dependen de las versiones elegidas de Supabase y
Prisma y de la configuración concreta del proyecto.

### 13.1. Frontend

Ejemplo de `.env` del frontend:

``` env
VITE_API_URL=http://localhost:3000/api/v1
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

La clave pública de Supabase puede aparecer en el frontend porque está
diseñada para uso público, siempre que las políticas y permisos estén
correctamente configurados.

Según la versión y la configuración actual de Supabase, el nombre de la
variable podría utilizar una publishable key en lugar del nombre
histórico `anon`.

### 13.2. Backend

Ejemplo de `.env` del backend:

``` env
PORT=3000
DATABASE_URL=
DIRECT_URL=
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
ADMIN_USER_ID=
FRONTEND_URL=http://localhost:5173
```

Consideraciones:

-   `DATABASE_URL`: conexión utilizada por la aplicación, normalmente
    mediante el pooler cuando corresponda.
-   `DIRECT_URL`: conexión directa para tareas que la requieran, como
    migraciones, según la configuración de Prisma y Supabase.
-   `SUPABASE_URL`: URL del proyecto Supabase.
-   `SUPABASE_PUBLISHABLE_KEY`: clave pública cuando sea necesaria para
    alguna integración del backend.
-   `SUPABASE_SECRET_KEY`: clave secreta; solo en backend y únicamente
    si la implementación realmente la necesita.
-   `ADMIN_USER_ID`: identificador de la cuenta administradora
    autorizada.
-   `FRONTEND_URL`: origen permitido para CORS.

### Reglas para las variables de entorno

-   Los archivos `.env` no deben subirse a Git.
-   Debe existir un `.env.example` con nombres de variables y valores
    vacíos o ilustrativos.
-   Nunca colocar secretos en variables `VITE_`, porque Vite las expone
    al código del navegador.
-   Configurar las variables reales en los entornos de desarrollo y
    despliegue.
-   No asumir que todas las variables propuestas serán necesarias: se
    confirmarán al implementar cada integración.

## 14. Base de datos y Prisma

Se utilizará PostgreSQL alojado en Supabase y Prisma como ORM desde
NestJS.

Se deberá:

-   Definir el esquema inicial.
-   Configurar las conexiones necesarias.
-   Crear migraciones.
-   Definir claves foráneas.
-   Definir restricciones únicas.
-   Crear índices donde sean útiles.
-   Preparar datos iniciales si hacen falta.
-   Verificar las relaciones entre productos, categorías, imágenes y
    variantes.

### Conexiones

En determinadas configuraciones de Supabase y Prisma se utilizan dos
URLs:

-   Una conexión mediante pooler para el funcionamiento habitual de la
    aplicación.
-   Una conexión directa para migraciones u operaciones que requieran
    conexión directa.

La configuración concreta debe seguir la documentación vigente de Prisma
y Supabase y las opciones disponibles en el proyecto.

## 15. Pruebas y calidad

La implementación debe verificarse por capas.

### Pruebas unitarias

-   Servicios de productos.
-   Servicios de categorías.
-   Lógica de variantes y stock.
-   Validaciones.
-   Reglas de publicación y archivado.
-   Autorización.

### Pruebas de endpoints

Con Supertest:

-   Consultar catálogo público.
-   Consultar detalle.
-   Crear producto.
-   Editar producto.
-   Cambiar estado.
-   Crear y modificar categorías.
-   Administrar variantes.
-   Solicitar URL firmada.
-   Eliminar imágenes.
-   Comprobar que las rutas administrativas rechacen solicitudes no
    autorizadas.

### Pruebas de integración

-   Persistencia real en PostgreSQL.
-   Relaciones entre productos y categorías.
-   Relaciones entre productos e imágenes.
-   Relaciones entre productos y variantes.
-   Comportamiento ante datos inválidos.
-   Restricciones de integridad.
-   Flujo de carga de imágenes.
-   Manejo de errores entre Storage y la base de datos.

### Pruebas manuales de extremo a extremo

-   La administradora inicia sesión.
-   Crea un producto.
-   Sube varias imágenes.
-   Modifica el precio y la descripción.
-   Configura talles y stock.
-   Publica el producto.
-   El producto aparece en la tienda pública.
-   Un visitante lo agrega al carrito.
-   El visitante continúa mediante WhatsApp.
-   La administradora modifica u oculta el producto.
-   El catálogo público refleja el cambio.
-   Un usuario no autorizado no puede modificar información.

## 16. Despliegue

La propuesta de despliegue es:

  Componente       Servicio
  ---------------- ------------------
  Frontend React   Vercel
  Backend NestJS   Render
  PostgreSQL       Supabase
  Autenticación    Supabase Auth
  Imágenes         Supabase Storage

### Tareas de despliegue

1.  Crear y configurar el proyecto de Supabase.
2.  Aplicar las migraciones de PostgreSQL.
3.  Configurar Auth.
4.  Crear y configurar el bucket de Storage.
5.  Publicar el backend en Render.
6.  Configurar variables de entorno del backend.
7.  Configurar CORS para el dominio real de Vercel.
8.  Configurar la URL de la API en Vercel.
9.  Configurar las variables públicas de Supabase en Vercel.
10. Verificar el inicio de sesión.
11. Verificar las rutas públicas y privadas.
12. Probar la carga de imágenes.
13. Probar la actualización del catálogo.
14. Probar el flujo completo de carrito y WhatsApp.

## 17. Fases de implementación

La implementación se realizará en etapas. Antes de empezar a programar
el backend, hay que entender completamente el frontend actual.

### Fase 0 --- Auditoría y preparación

Objetivo: conocer el proyecto existente y evitar romper funcionalidades.

Tareas:

-   Revisar la estructura real del repositorio.
-   Ejecutar el frontend actual.
-   Inspeccionar componentes, hooks, rutas y estilos.
-   Revisar `src/data/productos.js`.
-   Entender el modelo actual de producto.
-   Identificar todos los lugares que consumen los datos locales.
-   Revisar cómo funcionan el carrito y el checkout de WhatsApp.
-   Identificar cómo se representan imágenes, talles, cantidades y
    precios.
-   Revisar el `package.json` y las dependencias.
-   Identificar funcionalidades que deben preservarse.
-   Crear una rama de trabajo.
-   Documentar el comportamiento actual y los posibles puntos de
    integración.

**No instalar NestJS ni modificar la estructura del frontend antes de
completar esta auditoría.**

Resultado esperado: un diagnóstico del frontend y una propuesta
confirmada de integración.

### Fase 1 --- Diseño del dominio y contratos de API

Objetivo: cerrar el modelo antes de implementar persistencia y
endpoints.

Tareas:

-   Definir los campos definitivos de `Product`.
-   Definir `Category`.
-   Definir `ProductImage`.
-   Definir `ProductVariant`.
-   Acordar estados de publicación.
-   Acordar reglas de stock.
-   Definir qué significa eliminar, archivar y despublicar.
-   Definir cómo se ordenan las imágenes.
-   Definir las reglas para eliminar categorías con productos asociados.
-   Definir filtros, búsqueda, orden y paginación.
-   Definir contratos de request y response.
-   Definir errores y códigos HTTP.
-   Revisar los contratos con las necesidades reales del panel.

Resultado esperado: modelo de dominio y contratos de API acordados.

### Fase 2 --- Preparación de Supabase y NestJS

Objetivo: dejar lista la infraestructura y la base técnica.

Tareas:

-   Crear el proyecto de Supabase.
-   Configurar PostgreSQL.
-   Configurar Auth.
-   Crear el bucket de Storage.
-   Crear la aplicación NestJS en `backend/`.
-   Configurar variables de entorno.
-   Configurar Prisma.
-   Definir el esquema inicial.
-   Crear y ejecutar migraciones.
-   Configurar validación global de DTO.
-   Configurar Swagger.
-   Configurar CORS.
-   Crear la conexión y el módulo de base de datos.
-   Preparar pruebas básicas.

Resultado esperado: backend ejecutándose y conectado a PostgreSQL.

### Fase 3 --- API del catálogo

Objetivo: implementar las operaciones principales del catálogo.

Tareas:

-   CRUD de productos.
-   CRUD de categorías.
-   Consulta pública de productos publicados.
-   Consulta pública de detalle.
-   Filtros por categoría.
-   Búsqueda.
-   Ordenamiento.
-   Paginación.
-   Gestión de estados.
-   Gestión de variantes y stock.
-   Validaciones de negocio.
-   Pruebas de servicios y endpoints.

Resultado esperado: API del catálogo funcional, documentada y probada.

### Fase 4 --- Autenticación y almacenamiento

Objetivo: habilitar de forma segura la administración.

Tareas:

-   Integrar validación de JWT de Supabase.
-   Implementar Guards.
-   Verificar `ADMIN_USER_ID`.
-   Proteger endpoints administrativos.
-   Implementar generación de URLs firmadas.
-   Validar formato y tamaño de imágenes.
-   Registrar imágenes en la base de datos.
-   Implementar eliminación de imágenes.
-   Resolver fallos y archivos huérfanos.
-   Probar permisos y flujo de almacenamiento.

Resultado esperado: operaciones administrativas protegidas y carga de
imágenes funcional.

### Fase 5 --- Panel administrativo

Objetivo: permitir que la dueña de la tienda gestione el catálogo sin
programar.

Tareas:

-   Crear rutas administrativas.
-   Implementar login.
-   Proteger rutas del panel.
-   Crear dashboard.
-   Crear listado de productos.
-   Implementar búsqueda y filtros.
-   Crear formulario de producto.
-   Implementar edición.
-   Implementar carga y previsualización de imágenes.
-   Implementar orden de imágenes e imagen principal.
-   Implementar categorías.
-   Implementar variantes y stock.
-   Implementar publicación, ocultamiento y archivado.
-   Agregar validaciones y confirmaciones.

Resultado esperado: la administradora puede gestionar el catálogo desde
una interfaz amigable.

### Fase 6 --- Integración de la tienda pública

Objetivo: reemplazar los datos locales por datos reales de la API sin
perder la experiencia actual.

Tareas:

-   Configurar Axios.
-   Crear servicios de API.
-   Adaptar el catálogo para consumir productos desde NestJS.
-   Adaptar el detalle.
-   Adaptar las galerías para usar las imágenes de Storage.
-   Adaptar la selección de talles.
-   Adaptar la información de stock.
-   Mantener el carrito.
-   Mantener el checkout por WhatsApp.
-   Validar precio y disponibilidad actuales antes de generar el
    mensaje.
-   Retirar los datos locales solo cuando ya no sean necesarios.
-   Probar el sitio completo.

Resultado esperado: tienda pública conectada al backend y con su flujo
actual preservado.

### Fase 7 --- Pruebas finales y despliegue

Objetivo: verificar la aplicación completa y publicarla.

Tareas:

-   Ejecutar pruebas unitarias.
-   Ejecutar pruebas de integración.
-   Probar permisos.
-   Probar operaciones de productos y categorías.
-   Probar variantes y stock.
-   Probar almacenamiento.
-   Probar el flujo administrativo completo.
-   Probar el catálogo público.
-   Probar carrito y WhatsApp.
-   Revisar variables de entorno.
-   Publicar backend en Render.
-   Publicar frontend en Vercel.
-   Configurar CORS y URLs de producción.
-   Verificar el funcionamiento en producción.

Resultado esperado: aplicación desplegada y utilizable por la
administradora y los visitantes.

## 18. Funcionalidades fuera del alcance inicial

Para mantener el proyecto acotado, no se incluirán inicialmente:

-   Cuentas de clientes.
-   Registro público.
-   Pagos online.
-   Integración con Mercado Pago.
-   Gestión automática de pedidos.
-   Historial de ventas.
-   Estadísticas avanzadas.
-   Cupones y promociones complejas.
-   Notificaciones por correo.
-   Integración con empresas de envío.
-   Reservas automáticas de stock.
-   Sistema de múltiples administradores con roles complejos.

Estas funcionalidades pueden evaluarse más adelante si la tienda las
necesita.

## 19. Criterios de finalización

La primera versión se considerará terminada cuando se cumplan estas
condiciones:

### Administración

-   La dueña puede iniciar sesión.
-   Puede crear un producto.
-   Puede editar nombre, descripción y precio.
-   Puede subir varias imágenes.
-   Puede ordenar las imágenes y elegir una principal.
-   Puede gestionar categorías.
-   Puede gestionar talles y stock.
-   Puede publicar, ocultar o archivar productos.
-   Puede realizar estas tareas sin modificar código.

### Tienda pública

-   Los productos publicados aparecen en el catálogo.
-   Los productos no publicados no aparecen públicamente.
-   Se pueden consultar los detalles.
-   Se pueden ver las imágenes.
-   Se pueden buscar y filtrar productos.
-   Se pueden seleccionar talles y cantidades.
-   El carrito sigue funcionando.
-   El flujo de WhatsApp sigue funcionando.
-   La información de precio y disponibilidad se valida antes de
    preparar el mensaje cuando corresponda.

### Seguridad y persistencia

-   Los cambios quedan guardados en PostgreSQL.
-   Las imágenes quedan almacenadas en Supabase Storage.
-   Las rutas administrativas requieren autenticación.
-   Un usuario no autorizado no puede crear ni modificar productos.
-   Los secretos no están expuestos en el frontend ni en el repositorio.
-   Las validaciones del backend impiden datos inválidos.
-   Las relaciones de la base de datos mantienen su integridad.

### Despliegue

-   El frontend está publicado en Vercel.
-   El backend está publicado en Render.
-   Supabase está configurado para base de datos, Auth y Storage.
-   La aplicación funciona en producción.

## 20. Orden recomendado para empezar

El primer paso no es instalar NestJS ni crear tablas.

Primero hay que realizar una **auditoría completa del repositorio
actual**:

1.  Revisar la estructura y configuración.
2.  Ejecutar la tienda actual.
3.  Inspeccionar el modelo de producto.
4.  Seguir cómo se utilizan los datos de `src/data/productos.js`.
5.  Revisar catálogo, detalle, galería, talles, carrito y WhatsApp.
6.  Identificar qué debe conservarse y qué deberá adaptarse.
7.  Confirmar el modelo de datos y los contratos de API.
8.  Recién entonces crear el backend y configurar Supabase.

Este orden reduce el riesgo de rehacer componentes que ya funcionan o de
introducir cambios innecesarios en la tienda existente.

------------------------------------------------------------------------

## Resumen de decisiones principales

  -----------------------------------------------------------------------
  Tema                                Decisión
  ----------------------------------- -----------------------------------
  Objetivo del backend                Que la dueña administre el catálogo
                                      sin tocar código

  Frontend                            Mantener React + Vite existente

  Lenguaje frontend                   JavaScript inicialmente

  Backend                             NestJS + TypeScript

  API                                 REST

  Base de datos                       PostgreSQL en Supabase

  ORM                                 Prisma

  Autenticación                       Supabase Auth

  Administradores iniciales           Una única cuenta

  Autorización inicial                `ADMIN_USER_ID`

  Imágenes                            Supabase Storage

  Subidas                             URLs firmadas generadas por el
                                      backend

  Carrito                             Se mantiene en el frontend

  Compra                              Se mantiene por WhatsApp

  Stock                               Manual e informativo, sin reservas
                                      automáticas

  Panel admin                         Dentro de la aplicación React
                                      existente

  Frontend hosting                    Vercel

  Backend hosting                     Render

  Primera tarea                       Auditar el repositorio antes de
                                      implementar
  -----------------------------------------------------------------------

**Idea central:** construir una herramienta que permita administrar
Malva Store de forma autónoma, sin sacrificar ni rehacer
innecesariamente la tienda que ya está funcionando.
