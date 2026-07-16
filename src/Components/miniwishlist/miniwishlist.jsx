import { useState } from "react";
import { useWishlist } from "../../context/wishlistContest";

const MiniWishlist = ({ onClose }) => {
  const { folders, addMovieToFolder } = useWishlist();
  const [activeFolder, setActiveFolder] = useState(null);
  const [justDropped, setJustDropped] = useState(null);

  const handleDragOver = (e, folderId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    setActiveFolder(folderId);
  };

  const handleDragLeave = () => setActiveFolder(null);

  const handleDrop = (e, folderId) => {
    e.preventDefault();
    const movieId = e.dataTransfer.getData("movieId");
    if (!movieId) return;

    addMovieToFolder(folderId, movieId);
    setActiveFolder(null);
    setJustDropped(folderId);
    setTimeout(() => {
      setJustDropped(null);
      onClose();
    }, 800);
  };

  return (
    <div className="miniwishlist w-64 bg-white text-black rounded-xl shadow-2xl border border-gray-200 p-4 font-[paraFont]">
      <p className="text-sm font-bold text-gray-700 mb-1">📁 Drop into a folder</p>
      <p className="text-xs text-gray-400 mb-3">Drag your movie onto a folder below</p>
      <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
        {folders.map((folder) => {
          const isActive = activeFolder === folder.id;
          const wasDropped = justDropped === folder.id;

          return (
            <div
              key={folder.id}
              onDragOver={(e) => handleDragOver(e, folder.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, folder.id)}
              className="relative text-sm px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 flex items-center justify-between overflow-hidden"
              style={{
                background: wasDropped
                  ? "linear-gradient(135deg, #a3e635, #4ade80)"
                  : isActive
                  ? "linear-gradient(135deg, #818cf8, #c084fc)"
                  : "#f3f4f6",
                color: isActive || wasDropped ? "white" : "#374151",
                transform: isActive ? "scale(1.03)" : "scale(1)",
                boxShadow: isActive
                  ? "0 4px 20px rgba(129,140,248,0.4)"
                  : wasDropped
                  ? "0 4px 20px rgba(74,222,128,0.4)"
                  : "none",
              }}
            >
              <span className="font-semibold">{folder.name}</span>
              <span
                className="text-xs px-1.5 py-0.5 rounded-full"
                style={{
                  background: isActive || wasDropped ? "rgba(255,255,255,0.25)" : "#e5e7eb",
                  color: isActive || wasDropped ? "white" : "#6b7280",
                }}
              >
                {wasDropped ? "✓ Added!" : `${folder.movies.length} films`}
              </span>

              {/* Drop zone pulse ring */}
              {isActive && (
                <span className="absolute inset-0 rounded-lg border-2 border-purple-300 animate-ping opacity-60 pointer-events-none" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MiniWishlist;
