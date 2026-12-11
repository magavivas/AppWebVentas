const PATHS = {
  menu: <path d="M3 7h18M3 12h18M3 17h18" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1.2 12.5H6.2z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  left: <path d="m14.5 6-6 6 6 6" />,
  right: <path d="m9.5 6 6 6-6 6" />,
  chat: <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" />,
  camera: (
    <>
      <path d="M3.5 8h3.2l1.8-2.5h7l1.8 2.5h3.2v11h-17z" />
      <circle cx="12" cy="13" r="3.6" />
    </>
  ),
};

// Decorative: the button or link around it carries the label.
function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

export default Icon;
