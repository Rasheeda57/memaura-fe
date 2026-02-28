import { useEffect, useRef, useState } from "react";
import { FRAME_PALETTE, STICKER_PALETTE } from "./palettes";

const BACKGROUNDS = [
  { id: "paper-cream", label: "Cream Paper", className: "bg-paper-cream" },
  { id: "grid-beige", label: "Grid Beige", className: "bg-grid-beige" },
  { id: "pastel-pink", label: "Pastel Pink", className: "bg-pastel-pink" },
  {
    id: "lavender-gradient",
    label: "Lavender Gradient",
    className: "bg-lavender-grad",
  },
  {
    id: "sunset-gradient",
    label: "Sunset Gradient",
    className: "bg-sunset-grad",
  },
];

const MOODS = ["calm", "happy", "anxious", "tired"];

const FONTS = [
  { id: "default", label: "System", css: "system-ui, sans-serif" },
  { id: "serif", label: "Serif", css: "Georgia, 'Times New Roman', serif" },
  { id: "script", label: "Handwritten", css: "'Segoe Script', cursive" },
];

export default function FrameEditor({ frame, onSave }) {
  const [title, setTitle] = useState("");
  const [background, setBackground] = useState("paper-cream");
  const [mood, setMood] = useState("calm");

  const [textBoxes, setTextBoxes] = useState([]);
  const [activeTextId, setActiveTextId] = useState(null);
  const [draggingTextId, setDraggingTextId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const [stickers, setStickers] = useState([]);
  const [activeStickerId, setActiveStickerId] = useState(null);
  const [draggingStickerId, setDraggingStickerId] = useState(null);
  const [stickerDragOffset, setStickerDragOffset] = useState({ x: 0, y: 0 });

  // visual frame image layer (different from `frame` prop)
  const [frameImage, setFrameImage] = useState({
    url: null,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    offsetX: 0,
    offsetY: 0,
  });
  const [draggingFrame, setDraggingFrame] = useState(false);
  const [frameDragOffset, setFrameDragOffset] = useState({ x: 0, y: 0 });

  const [toolbarVisible, setToolbarVisible] = useState(true);

  // doodle
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [tool, setTool] = useState("pen"); // pen | brush | eraser
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [eraserSize, setEraserSize] = useState(14);
  const [strokeColor, setStrokeColor] = useState("#333333");

  // load data from backend frame prop
  useEffect(() => {
    if (!frame) {
      setTitle("");
      setBackground("paper-cream");
      setMood("calm");
      setTextBoxes([]);
      setStickers([]);
      setFrameImage({
        url: null,
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        offsetX: 0,
        offsetY: 0,
      });
      clearCanvas();
      return;
    }

    setTitle(frame.title || "");
    setBackground(frame.background || "paper-cream");
    setMood(frame.mood || "calm");

    try {
      const parsed = frame.contentJson ? JSON.parse(frame.contentJson) : {};
      setTextBoxes(parsed.textBoxes || []);
      setStickers(parsed.stickers || []);
      setFrameImage(
        parsed.frame || {
          url: null,
          x: 0,
          y: 0,
          width: 0,
          height: 0,
          offsetX: 0,
          offsetY: 0,
        }
      );
    } catch {
      setTextBoxes([]);
      setStickers([]);
      setFrameImage({
        url: null,
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        offsetX: 0,
        offsetY: 0,
      });
    }

    clearCanvas();
  }, [frame]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // text boxes

  const addTextBox = () => {
    const id = Date.now().toString();
    setTextBoxes((prev) => [
      ...prev,
      { id, x: 60, y: 60, text: "", fontId: "default" },
    ]);
    setActiveTextId(id);
  };

  const updateTextBox = (id, patch) => {
    setTextBoxes((prev) =>
      prev.map((tb) => (tb.id === id ? { ...tb, ...patch } : tb))
    );
  };

  const moveTextBox = (id, dx, dy, absolute = false) => {
    setTextBoxes((prev) =>
      prev.map((tb) => {
        if (tb.id !== id) return tb;
        if (absolute) return { ...tb, x: dx, y: dy };
        return { ...tb, x: tb.x + dx, y: tb.y + dy };
      })
    );
  };

  const deleteTextBox = (id) => {
    setTextBoxes((prev) => prev.filter((tb) => tb.id !== id));
    if (activeTextId === id) setActiveTextId(null);
  };

  const handleTextMouseDown = (e, tb) => {
    setActiveTextId(tb.id);
    setDraggingTextId(tb.id);
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleTextMouseMove = (e) => {
    if (!draggingTextId) return;
    const canvasRect = e.currentTarget
      .closest(".journaling-canvas")
      .getBoundingClientRect();
    const x = e.clientX - canvasRect.left - dragOffset.x;
    const y = e.clientY - canvasRect.top - dragOffset.y;
    moveTextBox(draggingTextId, x, y, true);
  };

  const handleTextMouseUp = () => {
    setDraggingTextId(null);
  };

  // stickers

  const addStickerFromPalette = (url) => {
    const id = "s-" + Date.now().toString();
    const img = new Image();
    img.onload = () => {
      setStickers((prev) => [
        ...prev,
        {
          id,
          url,
          x: 40,
          y: 40,
          z: prev.length + 1,
          width: img.width,
          height: img.height,
          offsetX: 0,
          offsetY: 0,
        },
      ]);
      setActiveStickerId(id);
    };
    img.src = url;
  };

  const moveSticker = (id, dx, dy, absolute = false) => {
    setStickers((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        if (absolute) return { ...s, x: dx, y: dy };
        return { ...s, x: s.x + dx, y: s.y + dy };
      })
    );
  };

  const updateStickerSize = (id, w, h) => {
    setStickers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, width: w, height: h } : s))
    );
  };

  const updateStickerOffset = (id, ox, oy) => {
    setStickers((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, offsetX: s.offsetX + ox, offsetY: s.offsetY + oy }
          : s
      )
    );
  };

  const changeStickerLayer = (id, direction) => {
    setStickers((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, z: (s.z || 0) + (direction === "up" ? 1 : -1) }
          : s
      )
    );
  };

  const deleteSticker = (id) => {
    setStickers((prev) => prev.filter((s) => s.id !== id));
    if (activeStickerId === id) setActiveStickerId(null);
  };

  const handleStickerMouseDown = (e, s) => {
    e.stopPropagation();
    setActiveStickerId(s.id);
    setDraggingStickerId(s.id);
    const rect = e.currentTarget.getBoundingClientRect();
    setStickerDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleStickerMouseMove = (e) => {
    if (!draggingStickerId) return;
    const canvasRect = e.currentTarget
      .closest(".journaling-canvas")
      .getBoundingClientRect();
    const x = e.clientX - canvasRect.left - stickerDragOffset.x;
    const y = e.clientY - canvasRect.top - stickerDragOffset.y;
    moveSticker(draggingStickerId, x, y, true);
  };

  const handleStickerMouseUp = (e, s) => {
    setDraggingStickerId(null);
    if (!s || !e || !e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateStickerSize(s.id, rect.width, rect.height);
  };

  const handleUploadSticker = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    addStickerFromPalette(url);
    e.target.value = "";
  };

  // frames

  const chooseFrame = (url) => {
    if (!url) {
      setFrameImage({
        url: null,
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        offsetX: 0,
        offsetY: 0,
      });
      return;
    }
    const img = new Image();
    img.onload = () => {
      setFrameImage({
        url,
        x: 0,
        y: 0,
        width: img.width,
        height: img.height,
        offsetX: 0,
        offsetY: 0,
      });
    };
    img.src = url;
  };

  const handleUploadFrame = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => chooseFrame(reader.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const updateFrameOffset = (ox, oy) => {
    setFrameImage((f) => ({
      ...f,
      offsetX: f.offsetX + ox,
      offsetY: f.offsetY + oy,
    }));
  };

  const updateFrameSize = (w, h) => {
    setFrameImage((f) => ({ ...f, width: w, height: h }));
  };

  const handleFrameMouseDown = (e) => {
    setDraggingFrame(true);
    const rect = e.currentTarget.getBoundingClientRect();
    setFrameDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleFrameMouseUp = () => {
    setDraggingFrame(false);
  };

  // doodle

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleMouseDown = (e) => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
    } else {
      ctx.globalCompositeOperation = "source-over";
    }
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setDrawing(true);
  };

  const handleMouseMove = (e) => {
    if (draggingFrame) {
      const canvasRect = e.currentTarget
        .closest(".journaling-canvas")
        .getBoundingClientRect();
      const x = e.clientX - canvasRect.left - frameDragOffset.x;
      const y = e.clientY - canvasRect.top - frameDragOffset.y;
      setFrameImage((f) => ({ ...f, x, y }));
      return;
    }

    if (draggingStickerId) {
      handleStickerMouseMove(e);
      return;
    }

    if (!drawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e);

    if (tool === "pen") {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.globalAlpha = 1;
    } else if (tool === "brush") {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth * 2;
      ctx.globalAlpha = 0.6;
    } else {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
      ctx.lineWidth = eraserSize;
      ctx.globalAlpha = 1;
    }

    ctx.lineCap = "round";
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  const handleMouseUp = () => {
    setDrawing(false);
    setDraggingStickerId(null);
    setDraggingFrame(false);
  };

  // save

  const handleSave = () => {
    const contentJson = JSON.stringify({
      textBoxes,
      stickers,
      frame: frameImage,
    });
    onSave({ title, background, mood, contentJson });
  };

  const bgClass =
    "canvas " +
    (BACKGROUNDS.find((b) => b.id === background)?.className || "");

  return (
    <div className="editor fullscreen-editor">
      {toolbarVisible && (
<div className="cute-toolbar">
          <button
            className={tool === "pen" ? "tool-btn active" : "tool-btn"}
            onClick={() => setTool("pen")}
          >
            🖊 Pen
          </button>
          <button
            className={tool === "brush" ? "tool-btn active" : "tool-btn"}
            onClick={() => setTool("brush")}
          >
            🎨 Brush
          </button>
          <button
            className={tool === "eraser" ? "tool-btn active" : "tool-btn"}
            onClick={() => setTool("eraser")}
          >
            🩹 Eraser
          </button>

          <label className="tool-label-inline">
            Pen
            <input
              type="range"
              min="1"
              max="25"
              value={strokeWidth}
              onChange={(e) => setStrokeWidth(Number(e.target.value))}
            />
          </label>

          <label className="tool-label-inline">
            Eraser
            <input
              type="range"
              min="6"
              max="100"
              value={eraserSize}
              onChange={(e) => setEraserSize(Number(e.target.value))}
            />
          </label>

          <label className="tool-label-inline">
            Color
            <input
              type="color"
              value={strokeColor}
              onChange={(e) => setStrokeColor(e.target.value)}
            />
          </label>

          <button className="tool-btn" onClick={addTextBox}>
            + Text box
          </button>

          {STICKER_PALETTE.length > 0 && (
            <select
              className="tool-label-inline"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  addStickerFromPalette(e.target.value);
                  e.target.value = "";
                }
              }}
            >
              <option value="">Add sticker…</option>
              {STICKER_PALETTE.map((s) => (
                <option key={s.id} value={s.url}>
                  {s.label}
                </option>
              ))}
            </select>
          )}

          <label className="tool-label-inline">
            Upload sticker
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadSticker}
            />
          </label>

          <label className="tool-label-inline">
            Frame
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadFrame}
            />
          </label>
          {frameImage.url && (
            <button
              className="tool-btn"
              onClick={() => chooseFrame(null)}
              title="Remove frame"
            >
              ✕ Frame
            </button>
          )}

          {FRAME_PALETTE.length > 0 && (
            <select
              className="tool-label-inline"
              value={frameImage.url || ""}
              onChange={(e) => chooseFrame(e.target.value)}
            >
              <option value="">Choose frame…</option>
              {FRAME_PALETTE.map((f) => (
                <option key={f.id} value={f.url}>
                  {f.label}
                </option>
              ))}
            </select>
          )}

          {frameImage.url && (
            <div className="tool-label-inline" style={{ fontSize: "0.75rem" }}>
              <button onClick={() => updateFrameOffset(0, -10)}>↑ img</button>
              <button onClick={() => updateFrameOffset(0, 10)}>↓ img</button>
              <button onClick={() => updateFrameOffset(-10, 0)}>← img</button>
              <button onClick={() => updateFrameOffset(10, 0)}>→ img</button>
              <span style={{ marginLeft: "0.5rem" }}>
                resize frame by dragging
              </span>
            </div>
          )}

          <select
            value={
              activeTextId
                ? textBoxes.find((t) => t.id === activeTextId)?.fontId ||
                  "default"
                : "default"
            }
            onChange={(e) =>
              activeTextId &&
              updateTextBox(activeTextId, { fontId: e.target.value })
            }
          >
            {FONTS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>

          <select
            value={background}
            onChange={(e) => setBackground(e.target.value)}
          >
            {BACKGROUNDS.map((bg) => (
              <option key={bg.id} value={bg.id}>
                {bg.label}
              </option>
            ))}
          </select>

          <select value={mood} onChange={(e) => setMood(e.target.value)}>
            {MOODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <button className="primary" onClick={handleSave}>
            Save
          </button>

          <button
            className="ghost"
            onClick={() => setToolbarVisible(false)}
            style={{ marginLeft: "auto" }}
          >
            Hide tools
          </button>
        </div>
      )}

      {!toolbarVisible && (
        <button
          className="toolbar-toggle"
          onClick={() => setToolbarVisible(true)}
        >
          Show tools
        </button>
      )}

      {/* full-screen journaling canvas */}
      <div className={bgClass + " journaling-canvas"}>
        {frameImage.url && (
          <div
            className="frame-wrapper"
            style={{
              left: frameImage.x,
              top: frameImage.y,
              width: frameImage.width,
              height: frameImage.height,
              zIndex: 1,
            }}
            onMouseDown={handleFrameMouseDown}
            onMouseUp={(e) => {
              handleFrameMouseUp();
              const rect = e.currentTarget.getBoundingClientRect();
              updateFrameSize(rect.width, rect.height);
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleFrameMouseUp}
          >
            <img
              src={frameImage.url}
              alt="frame"
              style={{
                position: "absolute",
                left: frameImage.offsetX,
                top: frameImage.offsetY,
              }}
            />
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={900}
          height={480}
          className="doodle-canvas full"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />

        {FRAME_PALETTE.length > 0 && (
          <div className="frame-palette">
            {FRAME_PALETTE.map((f) => (
              <img
                key={f.id}
                src={f.url}
                alt={f.label}
                title={f.label}
                onClick={() => chooseFrame(f.url)}
              />
            ))}
          </div>
        )}

        {textBoxes.map((tb) => {
          const fontCss =
            FONTS.find((f) => f.id === tb.fontId)?.css || FONTS[0].css;
          return (
            <div
              key={tb.id}
              className={
                "floating-text-wrapper" +
                (tb.id === activeTextId ? " active" : "")
              }
              style={{ left: tb.x, top: tb.y, zIndex: 3 }}
              onMouseDown={(e) => handleTextMouseDown(e, tb)}
              onMouseUp={handleTextMouseUp}
              onMouseLeave={handleTextMouseUp}
              onMouseMove={handleTextMouseMove}
            >
              <textarea
                className="floating-text"
                style={{ fontFamily: fontCss }}
                value={tb.text}
                placeholder="Type here..."
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveTextId(tb.id);
                }}
                onChange={(e) =>
                  updateTextBox(tb.id, { text: e.target.value })
                }
              />
              {tb.id === activeTextId && (
                <div className="floating-controls">
                  <button onClick={() => moveTextBox(tb.id, 0, -10)}>↑</button>
                  <button onClick={() => moveTextBox(tb.id, 0, 10)}>↓</button>
                  <button onClick={() => moveTextBox(tb.id, -10, 0)}>←</button>
                  <button onClick={() => moveTextBox(tb.id, 10, 0)}>→</button>
                  <button onClick={() => deleteTextBox(tb.id)}>✕</button>
                </div>
              )}
            </div>
          );
        })}

        {stickers
          .slice()
          .sort((a, b) => (a.z || 0) - (b.z || 0))
          .map((s) => (
            <div
              key={s.id}
              className={
                "sticker-wrapper" + (s.id === activeStickerId ? " active" : "")
              }
              style={{
                left: s.x,
                top: s.y,
                zIndex: s.z || 0,
                width: s.width || 100,
                height: s.height || 100,
              }}
              onMouseDown={(e) => handleStickerMouseDown(e, s)}
              onMouseUp={(e) => handleStickerMouseUp(e, s)}
              onMouseLeave={(e) => handleStickerMouseUp(e, s)}
              onMouseMove={handleStickerMouseMove}
              onClick={(e) => {
                e.stopPropagation();
                setActiveStickerId(s.id);
              }}
            >
              <img
                src={s.url}
                alt="sticker"
                style={{
                  position: "absolute",
                  left: s.offsetX || 0,
                  top: s.offsetY || 0,
                }}
              />
            </div>
          ))}

        {activeStickerId && (() => {
          const s = stickers.find((st) => st.id === activeStickerId);
          if (!s) return null;
          return (
            <div
              className="sticker-controls floating-controls"
              style={{ left: s.x, top: s.y + 60 }}
            >
              <button onClick={() => moveSticker(s.id, 0, -10)}>↑</button>
              <button onClick={() => moveSticker(s.id, 0, 10)}>↓</button>
              <button onClick={() => moveSticker(s.id, -10, 0)}>←</button>
              <button onClick={() => moveSticker(s.id, 10, 0)}>→</button>
              <button onClick={() => changeStickerLayer(s.id, "up")}>⊞</button>
              <button onClick={() => changeStickerLayer(s.id, "down")}>
                ⊟
              </button>
              <button onClick={() => updateStickerOffset(s.id, 0, -10)}>
                ↑ img
              </button>
              <button onClick={() => updateStickerOffset(s.id, 0, 10)}>
                ↓ img
              </button>
              <button onClick={() => updateStickerOffset(s.id, -10, 0)}>
                ← img
              </button>
              <button onClick={() => updateStickerOffset(s.id, 10, 0)}>
                → img
              </button>
              <button onClick={() => deleteSticker(s.id)}>✕</button>
            </div>
          );
        })()}

        <div className="sticker-palette">
          {STICKER_PALETTE.map((sp) => (
            <img
              key={sp.id}
              src={sp.url}
              alt={sp.label}
              title={sp.label}
              onClick={() => addStickerFromPalette(sp.url)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

