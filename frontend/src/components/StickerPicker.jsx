import { useState } from "react";

export function StickerPicker({ stickers, onSelectSticker, onUploadSticker }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="picker">
      <button className="pill-button" onClick={() => setOpen(!open)}>
        <span className="pill-button-icon">⭐</span>
        <span>Choose sticker</span>
      </button>

      {open && (
        <div className="picker-popover">
          <div className="picker-header">
            <span className="picker-title">Stickers</span>
            <button
              className="picker-upload"
              onClick={() => onUploadSticker?.()}
            >
              <span className="pill-button-icon">⬆️</span>
              <span>Upload sticker</span>
            </button>
          </div>

          <div className="picker-grid">
            {stickers.map((sticker) => (
              <button
                key={sticker.id}
                className="picker-thumb picker-thumb--square"
                onClick={() => {
                  onSelectSticker(sticker.url);
                  setOpen(false);
                }}
              >
                <img src={sticker.url} alt={sticker.label} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
