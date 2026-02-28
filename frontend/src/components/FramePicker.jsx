import { useState } from "react";

export function FramePicker({ frames, onSelectFrame, onUploadFrame }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="picker">
      <button className="pill-button" onClick={() => setOpen(!open)}>
        <span className="pill-button-icon">🖼️</span>
        <span>Choose frame</span>
      </button>

      {open && (
        <div className="picker-popover">
          <div className="picker-header">
            <span className="picker-title">Frames</span>
            <button
              className="picker-upload"
              onClick={() => onUploadFrame?.()}
            >
              <span className="pill-button-icon">⬆️</span>
              <span>Upload frame</span>
            </button>
          </div>

          <div className="picker-grid">
            {frames.map((frame) => (
              <button
                key={frame.id}
                className="picker-thumb"
                onClick={() => {
                  onSelectFrame(frame.url);
                  setOpen(false);
                }}
              >
                <img src={frame.url} alt={frame.label} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
