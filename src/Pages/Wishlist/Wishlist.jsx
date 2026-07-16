import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWishlist } from "../../context/wishlistContest";

/* Folder emoji map – auto-picks a vibe per name */
const folderEmoji = (name = "") => {
  const n = name.toLowerCase();
  if (n.includes("romance") || n.includes("love"))   return "💘";
  if (n.includes("action") || n.includes("fight"))   return "⚡";
  if (n.includes("comedy") || n.includes("fun"))     return "😂";
  if (n.includes("drama"))                           return "🎭";
  if (n.includes("horror") || n.includes("scary"))  return "👻";
  if (n.includes("sci") || n.includes("space"))      return "🚀";
  if (n.includes("crime") || n.includes("thriller")) return "🔪";
  if (n.includes("anime"))                           return "🌸";
  return "🎬";
};

/* Gradient map per folder index */
const GRADIENTS = [
  "linear-gradient(135deg,#6366f1,#a855f7)",
  "linear-gradient(135deg,#f43f5e,#fb923c)",
  "linear-gradient(135deg,#10b981,#06b6d4)",
  "linear-gradient(135deg,#f59e0b,#ef4444)",
  "linear-gradient(135deg,#3b82f6,#6366f1)",
  "linear-gradient(135deg,#ec4899,#8b5cf6)",
  "linear-gradient(135deg,#14b8a6,#a3e635)",
  "linear-gradient(135deg,#f97316,#facc15)",
];

const Wishlist = () => {
  const [newFolder, setNewFolder] = useState("");
  const [dragOver, setDragOver] = useState(null);   // folderId being hovered
  const [justDropped, setJustDropped] = useState(null);
  const { folders, addFolder, addMovieToFolder } = useWishlist();
  const navigate = useNavigate();

  /* ── New folder ─────────────────────────────── */
  function handleAddFolder() {
    addFolder(newFolder);
    setNewFolder("");
  }

  /* ── Drag-and-drop onto folder cards ────────── */
  const handleDragOver = (e, folderId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    setDragOver(folderId);
  };
  const handleDragLeave = (e) => {
    // Only clear if leaving the folder card entirely
    if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(null);
  };
  const handleDrop = (e, folderId) => {
    e.preventDefault();
    const movieId = e.dataTransfer.getData("movieId");
    if (!movieId) { setDragOver(null); return; }
    addMovieToFolder(folderId, movieId);
    setDragOver(null);
    setJustDropped(folderId);
    setTimeout(() => setJustDropped(null), 1400);
  };

  return (
    <div
      className="min-h-screen w-full text-white"
      style={{
        background: "linear-gradient(160deg, #07070f 0%, #0f0a1a 50%, #070d0f 100%)",
        paddingTop: "96px",
        paddingBottom: "60px",
      }}
    >
      {/* ── Header ──────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-8 mb-10">
        <div className="flex items-end justify-between">
          <div>
            <p
              className="text-xs font-bold tracking-widest uppercase mb-2"
              style={{ color: "rgba(168,85,247,0.8)" }}
            >
              Your collection
            </p>
            <h1
              className="text-5xl font-extrabold"
              style={{ fontFamily: "'headingFont', sans-serif", letterSpacing: "-1px" }}
            >
              My Moods 🎬
            </h1>
            <p className="mt-2 text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
              Drag any movie card from search results onto a folder to save it.
            </p>
          </div>

          {/* Movie count pill */}
          <div
            className="px-5 py-2 rounded-full text-sm font-semibold"
            style={{
              background: "rgba(168,85,247,0.15)",
              border: "1px solid rgba(168,85,247,0.3)",
              color: "rgba(168,85,247,1)",
            }}
          >
            {folders.reduce((a, f) => a + f.movies.length, 0)} movies saved
          </div>
        </div>

        {/* ── Add folder input ─────────────────── */}
        <div
          className="mt-8 flex items-center gap-3 p-1 pl-5 rounded-full"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(12px)",
            maxWidth: "480px",
          }}
        >
          <span className="text-lg">📁</span>
          <input
            type="text"
            value={newFolder}
            placeholder="Create a new mood folder…"
            className="flex-1 bg-transparent outline-none text-white placeholder-white/30 text-sm font-[paraFont]"
            onChange={(e) => setNewFolder(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleAddFolder(); }}
          />
          <button
            type="button"
            onClick={handleAddFolder}
            className="hero-btn-primary px-5 py-2 rounded-full text-sm font-semibold transition-all"
            style={{
              background: "linear-gradient(135deg,#a855f7,#7c3aed)",
              color: "white",
              border: "none",
              padding: "10px 22px",
              cursor: "pointer",
              borderRadius: "50px",
              fontSize: "13px",
              boxShadow: "0 4px 20px rgba(168,85,247,0.35)",
              transition: "transform 0.15s, box-shadow 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.04)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
          >
            + Create
          </button>
        </div>
      </div>

      {/* ── Folder grid ─────────────────────────── */}
      <div
        className="max-w-6xl mx-auto px-8 grid gap-5"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}
      >
        {folders.map((folder, idx) => {
          const isOver    = dragOver    === folder.id;
          const wasDropped = justDropped === folder.id;
          const gradient  = wasDropped
            ? "linear-gradient(135deg,#22c55e,#16a34a)"
            : isOver
            ? "linear-gradient(135deg,#818cf8,#c084fc)"
            : GRADIENTS[idx % GRADIENTS.length];

          return (
            <div
              key={folder.id}
              onDragOver={(e) => handleDragOver(e, folder.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, folder.id)}
              onClick={() => navigate(`/wishlist/${folder.id}`)}
              style={{
                background: "rgba(255,255,255,0.04)",
                border: isOver
                  ? "2px solid rgba(168,85,247,0.8)"
                  : wasDropped
                  ? "2px solid rgba(34,197,94,0.8)"
                  : "1px solid rgba(255,255,255,0.08)",
                borderRadius: "20px",
                cursor: "pointer",
                transition: "transform 0.2s, box-shadow 0.2s, border 0.15s",
                transform: isOver ? "scale(1.04) translateY(-4px)" : "scale(1)",
                boxShadow: isOver
                  ? "0 20px 60px rgba(168,85,247,0.3)"
                  : "0 4px 20px rgba(0,0,0,0.3)",
                backdropFilter: "blur(12px)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Gradient top band */}
              <div
                style={{
                  width: "100%",
                  height: "6px",
                  background: gradient,
                  transition: "background 0.3s",
                }}
              />

              <div className="p-6">
                {/* Emoji + name */}
                <div className="flex items-center justify-between mb-4">
                  <span style={{ fontSize: "36px" }}>{folderEmoji(folder.name)}</span>

                  {/* Drop-zone pulse ring */}
                  {isOver && (
                    <span
                      style={{
                        display: "inline-block",
                        width: "10px", height: "10px",
                        borderRadius: "50%",
                        background: "#a855f7",
                        boxShadow: "0 0 0 0 rgba(168,85,247,0.5)",
                        animation: "pingPulse 1s ease-in-out infinite",
                      }}
                    />
                  )}
                  {wasDropped && (
                    <span style={{ fontSize: "20px" }}>✅</span>
                  )}
                </div>

                <h3 className="text-lg font-bold text-white mb-1">{folder.name}</h3>

                <p
                  className="text-xs mb-5"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  {wasDropped
                    ? "✓ Movie added!"
                    : isOver
                    ? "Drop to add movie"
                    : `${folder.movies.length} ${folder.movies.length === 1 ? "film" : "films"} saved`}
                </p>

                {/* Mini poster strip */}
                {folder.movies.length > 0 && (
                  <div className="flex gap-1.5 mb-4">
                    {folder.movies.slice(0, 5).map((id) => (
                      <div
                        key={id}
                        style={{
                          width: "36px", height: "52px",
                          borderRadius: "6px",
                          background: "rgba(255,255,255,0.08)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          overflow: "hidden",
                          flexShrink: 0,
                        }}
                      >
                        {/* We show placeholder tiles; full posters load in FolderView */}
                        <div style={{ width: "100%", height: "100%", background: gradient, opacity: 0.4 }} />
                      </div>
                    ))}
                    {folder.movies.length > 5 && (
                      <div
                        style={{
                          width: "36px", height: "52px",
                          borderRadius: "6px",
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "10px", color: "rgba(255,255,255,0.4)",
                          flexShrink: 0,
                        }}
                      >
                        +{folder.movies.length - 5}
                      </div>
                    )}
                  </div>
                )}

                {/* Open button */}
                <div
                  className="flex items-center justify-between"
                  style={{
                    borderTop: "1px solid rgba(255,255,255,0.07)",
                    paddingTop: "12px",
                  }}
                >
                  <span className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.35)" }}>
                    Click to open
                  </span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </div>
              </div>

              {/* Hover shimmer overlay */}
              <div
                style={{
                  position: "absolute", inset: 0,
                  background: "linear-gradient(135deg,rgba(255,255,255,0.04) 0%,transparent 60%)",
                  borderRadius: "20px",
                  pointerEvents: "none",
                }}
              />
            </div>
          );
        })}

        {/* Empty state */}
        {folders.length === 0 && (
          <div
            className="col-span-full flex flex-col items-center justify-center py-24 gap-4"
            style={{ color: "rgba(255,255,255,0.3)" }}
          >
            <span style={{ fontSize: "64px" }}>🗂️</span>
            <p className="text-xl font-semibold">No folders yet</p>
            <p className="text-sm">Create your first mood folder above!</p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pingPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(168,85,247,0.6); }
          50%       { box-shadow: 0 0 0 10px rgba(168,85,247,0); }
        }
      `}</style>
    </div>
  );
};

export default Wishlist;
