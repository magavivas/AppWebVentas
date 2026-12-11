// The top of the store with the banner, as it looks on a computer and on a
// phone, so it is clear which picture "the banner" is.
function Frame({ label, shape, image, title, linkText }) {
  return (
    <figure className={`admin-bannerpreview__${shape}`}>
      <div
        className={`admin-bannerpreview__screen ${image ? "admin-bannerpreview__screen--photo" : ""}`}
      >
        {image && <img src={image} alt="" />}
        <span className="admin-bannerpreview__logo">MALVA</span>
        <strong>{title.trim() || "Título de la portada"}</strong>
        <em>{linkText.trim() || "Texto del botón"}</em>
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

// `mobileImage` is the picture framed for phones; without it the other is used
function BannerPreview({ image, mobileImage, title, linkText }) {

  return (
    <section className="admin-bannerpreview" aria-label="Vista previa de la portada">
      <h2>Así se ve en la tienda</h2>
      <div>
        <Frame
          label="En computadora"
          shape="desktop"
          image={image}
          title={title}
          linkText={linkText}
        />
        <Frame
          label="En celular"
          shape="phone"
          image={mobileImage || image}
          title={title}
          linkText={linkText}
        />
      </div>
    </section>
  );
}

export default BannerPreview;
