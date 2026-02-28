// src/components/EditorCanvas.jsx
import { useState } from "react";
import { Rnd } from "react-rnd";
import EditorToolbar from "./EditorToolbar";

function EditorCanvas() {
  const [tool, setTool] = useState("cursor"); // default cursor
  const [frame, setFrame] = useState(null);   // { url, x, y, width, height } | null
  const [sticker, setSticker] = useState(null);

  const canvasWidth = 800;
  const canvasHeight = 800;

  const fitFrameToCanvas = (url) => {
    setFrame({
      url,
      x: 0,
      y: 0,
      width: canvasWidth,
      height: canvasHeight,
    });
  };

  return (
    <div className="editor-root">
      <EditorToolbar
        onSelectFrame={(url) => fitFrameToCanvas(url)}
        onUploadFrame={() => {}}
        onSelectSticker={(url) =>
          setSticker({
            url,
            x: canvasWidth / 2 - 80,
            y: canvasHeight / 2 - 80,
            width: 160,
            height: 160,
          })
        }
        onUploadSticker={() => {}}
        tool={tool}
        onToolChange={setTool}
      />

      <div
        className="canvas"
        style={{ width: canvasWidth, height: canvasHeight }}
      >
        {frame && (
          <Rnd
            size={{ width: frame.width, height: frame.height }}
            position={{ x: frame.x, y: frame.y }}
            onDragStop={(_, d) =>
              setFrame((f) => ({ ...f, x: d.x, y: d.y }))
            }
            onResizeStop={(_, __, ref, ___, position) =>
              setFrame((f) => ({
                ...f,
                width: parseFloat(ref.style.width),
                height: parseFloat(ref.style.height),
                x: position.x,
                y: position.y,
              }))
            }
            bounds="parent"
            enableResizing={tool === "cursor"}
            disableDragging={tool !== "cursor"}
          >
            <img
              src={frame.url}
              alt="frame"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </Rnd>
        )}

        {sticker && (
          <Rnd
            size={{ width: sticker.width, height: sticker.height }}
            position={{ x: sticker.x, y: sticker.y }}
            onDragStop={(_, d) =>
              setSticker((s) => ({ ...s, x: d.x, y: d.y }))
            }
            onResizeStop={(_, __, ref, ___, position) =>
              setSticker((s) => ({
                ...s,
                width: parseFloat(ref.style.width),
                height: parseFloat(ref.style.height),
                x: position.x,
                y: position.y,
              }))
            }
            bounds="parent"
            disableDragging={tool !== "cursor"}
            enableResizing={tool === "cursor"}
          >
            <img
              src={sticker.url}
              alt="sticker"
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </Rnd>
        )}
      </div>
    </div>
  );
}

export default EditorCanvas;
