export default function FrameList({ frames, onOpen, onDelete }) {
  return (
    <div className="card-grid">
      {frames.map((f) => (
        <article key={f.id} className="memory-card" onClick={() => onOpen(f)}>
          <div className="memory-card-header">
            <span className={`pill pill-${f.mood}`}>{f.mood}</span>
          </div>
          <h3>{f.title || "Untitled"}</h3>
          <p className="memory-card-date">
            {/* backend should return createdAt; otherwise omit */}
          </p>
          <button
            className="ghost small"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(f.id);
            }}
          >
            Delete
          </button>
        </article>
      ))}
    </div>
  );
}

