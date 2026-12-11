import { Link } from "react-router-dom";

function Help() {
  return (
    <main>
      <header className="page-header">
        <p className="breadcrumb">
          <Link to="/">Inicio</Link> / Ayuda
        </p>
        <h1>¿Cómo comprar?</h1>
      </header>

      <div className="wrap help">
        <div className="accordion">
          <details open>
            <summary>Paso a paso</summary>
            <p>
              Elegí la prenda, seleccioná talle y cantidad, y agregala al carrito.
              Cuando termines, tocá “Enviar pedido por WhatsApp”: te llega a nuestro
              chat con el detalle y el total, y desde ahí coordinamos el pago y el
              envío.
            </p>
          </details>
        </div>
      </div>
    </main>
  );
}

export default Help;
