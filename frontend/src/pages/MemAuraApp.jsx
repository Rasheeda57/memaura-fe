import { useEffect, useState } from "react";
import "../components/Editor.css";

import bgLogo from "../assets/MemAura.png";
import {
  getFrames,
  createFrame,
  updateFrame,
  deleteFrame,
  logout,
} from "../api";
import FrameEditor from "../components/FrameEditor";
import FrameList from "../components/FrameList";

export default function MemAuraApp({ user, onUserChange }) {
  const [frames, setFrames] = useState([]);
  const [loading, setLoading] = useState(true);

  const [view, setView] = useState("home"); // "home" | "editor"
  const [editingFrame, setEditingFrame] = useState(null); // frame or null

  const loadFrames = () => {
    setLoading(true);
    getFrames()
      .then((res) => setFrames(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFrames();
  }, []);

  const handleLogout = async () => {
    await logout();
    onUserChange(null);
  };

  const openNewEditor = () => {
    setEditingFrame(null);
    setView("editor");
  };

  const openEditorFor = (frame) => {
    setEditingFrame(frame);
    setView("editor");
  };

  const handleSaveFrame = async (frameData) => {
    if (editingFrame) {
      await updateFrame(editingFrame.id, frameData);
    } else {
      await createFrame(frameData);
    }
    await loadFrames();
    setView("home");
  };

  const handleDeleteFrame = async (id) => {
    await deleteFrame(id);
    await loadFrames();
  };

  // ─── HOME VIEW ────────────────────────────────────────────
  if (view === "home") {
    return (
      <div
        className="full-page home-with-bg"
        style={{ "--home-bg-image": `url(${bgLogo})` }}
      >
        <header className="topbar">
          <div className="logo">MemAura ✨</div>
          <div className="topbar-right">
            <span className="user-email">{user.email}</span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        </header>

        <main className="home-main">
          <div className="home-header">
            <div>
              <h1>Your Memories</h1>
              <p className="subtitle">
                Browse your journal pages or start a fresh aesthetic spread.
              </p>
            </div>
            <button className="primary" onClick={openNewEditor}>
              + New Page
            </button>
          </div>

          <section className="home-grid">
            {loading ? (
              <p>Loading...</p>
            ) : !frames.length ? (
              <p>No pages yet. Click “New Page” to begin.</p>
            ) : (
              <FrameList
                frames={frames}
                onOpen={openEditorFor}
                onDelete={handleDeleteFrame}
              />
            )}
          </section>
        </main>
      </div>
    );
  }

  // ─── EDITOR VIEW ─────────────────────────────────────────
  return (
    <div className="full-page editor-page">
      <header className="editor-topbar">
        <button className="ghost" onClick={() => setView("home")}>
          ← Back to Memories
        </button>
        <div className="editor-topbar-center">
          <span>{editingFrame ? "Edit Page" : "New Page"}</span>
        </div>
        <div className="editor-topbar-right" />
      </header>

      <main className="editor-main">
        <FrameEditor frame={editingFrame} onSave={handleSaveFrame} />
      </main>
    </div>
  );
}



