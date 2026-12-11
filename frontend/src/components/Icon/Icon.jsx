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
  plus: <path d="M12 5v14M5 12h14" />,
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  upload: <path d="M12 16V5m-4.5 4.5L12 5l4.5 4.5M5 19.5h14" />,
  trash: <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6" />,
  "plus-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.3 2.8 2.8L16 9.6" />
    </>
  ),
  "edit-lines": (
    <>
      <path d="M4 7h10M4 12h6M4 17h6" />
      <path d="m20 11-5.5 5.5-2.5.5.5-2.5L18 9z" />
    </>
  ),
  "archive-down": (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M12 8v6m-3-2.5 3 3 3-3" />
    </>
  ),
  box: (
    <>
      <path d="M4 8h16v11H4zM3 4.5h18V8H3z" />
      <path d="M10 12h4" />
    </>
  ),
  shapes: (
    <>
      <path d="m8 4 4 7H4z" />
      <circle cx="17" cy="16.5" r="3.5" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
    </>
  ),
  gallery: (
    <>
      <rect x="7" y="3.5" width="13.5" height="13.5" rx="2" />
      <path d="M4 7.5v11A2 2 0 0 0 6 20.5h11M7 14l3.5-3.5 4 4 2-2 3 3" />
    </>
  ),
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
