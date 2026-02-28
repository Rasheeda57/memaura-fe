const FONTS = [
  { id: "default", label: "System", css: "system-ui, sans-serif" },
  { id: "serif", label: "Serif", css: "Georgia, 'Times New Roman', serif" },
  { id: "script", label: "Handwritten", css: "'Segoe Script', cursive" },
];

export default function PreviewModal({ data, onClose }) {
  const {
    title,
    background,
    mood,
    stickers = [],
    textBoxes = [],
    frame = {},
  } = data;
  const frameUrl = frame.url;

  const bgClass = `canvas ${background}`;

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <button className="modal-close" onClick={onClose}>
          ×
        </button>
        <h2>Preview</h2>
        <p className="preview-subtitle">
          Mood: <strong>{mood}</strong>
        </p>

        <div className={bgClass}>
          {frameUrl && (
            <div
              className="frame-wrapper"
              style={{
                left: frame.x,
                top: frame.y,
                width: frame.width,
                height: frame.height,
                position: "absolute",
                zIndex: 1,
                overflow: "hidden",
              }}
            >
              <img
                src={frameUrl}
                alt="frame"
                style={{
                  position: "absolute",
                  left: frame.offsetX || 0,
                  top: frame.offsetY || 0,
                }}
              />
            </div>
          )}
          {title && <h3>{title}</h3>}

          {textBoxes.length ? (
            textBoxes.map((tb) => {
              const fontCss =
                FONTS.find((f) => f.id === tb.fontId)?.css || FONTS[0].css;
              return (
                <div
                  key={tb.id}
                  className="floating-text-wrapper"
                  style={{ left: tb.x, top: tb.y }}
                >
                  <div
                    className="floating-text"
                    style={{ fontFamily: fontCss, whiteSpace: "pre-wrap" }}
                  >
                    {tb.text}
                  </div>
                </div>
              );
            })
          ) : (
            <p style={{ whiteSpace: "pre-wrap" }}></p>
          )}

          <div className="stickers-layer">
            {stickers.map((s, idx) => (
              <div
                key={idx}
                className="sticker-wrapper"
                style={{
                  left: s.x,
                  top: s.y,
                  width: s.width || 100,
                  height: s.height || 100,
                }}
              >
                <img
                  src={s.url}
                  alt="sticker"
                  className="sticker"
                  style={{
                    left: s.offsetX || 0,
                    top: s.offsetY || 0,
                    position: "absolute",
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Export can be added later with html2canvas */}
      </div>
    </div>
  );
}
