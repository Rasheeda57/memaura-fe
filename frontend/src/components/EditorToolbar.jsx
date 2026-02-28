// src/components/EditorToolbar.jsx
import { FRAME_PALETTE, STICKER_PALETTE } from "./palettes";
import { FramePicker } from "./FramePicker";
import { StickerPicker } from "./StickerPicker";

export default function EditorToolbar({
  onSelectFrame,
  onUploadFrame,
  onSelectSticker,
  onUploadSticker,
  tool,
  onToolChange,
}) {
  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <button
          className={`pill-button ${
            tool === "cursor" ? "pill-button--active" : ""
          }`}
          onClick={() => onToolChange("cursor")}
        >
          <span className="pill-button-icon">🖱️</span>
          <span>Cursor</span>
        </button>
      </div>

      <div className="toolbar-group">
        <span className="toolbar-label">Frame</span>
        <FramePicker
          frames={FRAME_PALETTE}
          onSelectFrame={onSelectFrame}
          onUploadFrame={onUploadFrame}
        />
      </div>

      <div className="toolbar-group">
        <span className="toolbar-label">Sticker</span>
        <StickerPicker
          stickers={STICKER_PALETTE}
          onSelectSticker={onSelectSticker}
          onUploadSticker={onUploadSticker}
        />
      </div>
    </div>
  );
}

