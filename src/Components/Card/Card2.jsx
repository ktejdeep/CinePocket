import React, { useRef, useState } from "react";

const Card2 = ({ movieId, image, Name, rating, overview, certificate }) => {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  /* ── 3-D tilt on cursor move ─────────────────────── */
  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const { left, top, width, height } = card.getBoundingClientRect();
    const x = ((e.clientX - left) / width - 0.5) * 24;   // ±12°
    const y = ((e.clientY - top) / height - 0.5) * -24;  // ±12°
    setTilt({ x, y });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  /* ── Drag-to-wishlist ────────────────────────────── */
  const handleDragStart = (e) => {
    e.dataTransfer.setData("movieId", String(movieId));
    e.dataTransfer.effectAllowed = "copy";
    setIsDragging(true);
  };

  const handleDragEnd = () => setIsDragging(false);

  const stars = Math.round((rating / 10) * 5);

  return (
    <div
      ref={cardRef}
      draggable="true"
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(800px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) scale(${isDragging ? 0.93 : 1})`,
        transition: isDragging
          ? "transform 0.1s ease"
          : "transform 0.25s cubic-bezier(.03,.98,.52,.99)",
        boxShadow: isDragging
          ? "0 4px 20px rgba(0,0,0,0.6)"
          : `${tilt.x * -1.5}px ${tilt.y * 1.5}px 40px rgba(0,0,0,0.5)`,
      }}
      className="relative group w-52 flex-shrink-0 rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing"
    >
      {/* Poster image */}
      <div className="relative h-72 w-full overflow-hidden">
        <img
          src={image || "/assets/default.jpeg"}
          alt={Name}
          className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          draggable="false"
        />

        {/* Gradient overlay (always) */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent" />

        {/* Certificate badge */}
        {certificate && (
          <span className="absolute top-2 left-2 text-xs font-bold bg-yellow-400 text-gray-900 px-2 py-0.5 rounded-md shadow">
            {certificate}
          </span>
        )}

        {/* Drag hint overlay on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <span className="bg-black/60 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full tracking-wide border border-white/20">
            🎬 Drag to Wishlist
          </span>
        </div>
      </div>

      {/* Info panel */}
      <div className="bg-gray-900/95 backdrop-blur-sm p-3 flex flex-col gap-1">
        <p className="text-white font-bold text-sm leading-tight line-clamp-2">{Name}</p>

        {/* Star rating */}
        <div className="flex items-center gap-1">
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className={i < stars ? "text-yellow-400" : "text-gray-600"} style={{ fontSize: "11px" }}>★</span>
            ))}
          </div>
          <span className="text-gray-400 text-xs">{rating.toFixed(1)}</span>
        </div>

        <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed">{overview}</p>
      </div>

      {/* Sheen / glare layer */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `linear-gradient(135deg, rgba(255,255,255,0.07) 0%, transparent 60%)`,
        }}
      />
    </div>
  );
};

export default Card2;
