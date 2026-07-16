import React, { useRef, useState, useEffect } from "react";
import absoluteCinema from "../../assets/absolute-cinema.webp";

/* ── Famous posters from TMDB CDN ─────────────────── */
const POSTER_URLS = [
  "https://image.tmdb.org/t/p/w185/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",  // Shining
  "https://image.tmdb.org/t/p/w185/3bhkrj58Vtu7enYsLegHnDk7a2F.jpg",  // Godfather
  "https://image.tmdb.org/t/p/w185/saHP97rTPS5eLmrLQEcANmKrsFl.jpg",  // Interstellar
  "https://image.tmdb.org/t/p/w185/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg",  // Inception
  "https://image.tmdb.org/t/p/w185/1hRoyzDtpgMU7Dz4JF22RANzQO7.jpg",  // Oppenheimer
  "https://image.tmdb.org/t/p/w185/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg",  // Forrest Gump
  "https://image.tmdb.org/t/p/w185/qJ2tW6WMUDux911r6m7haRef0WH.jpg",  // Dark Knight
  "https://image.tmdb.org/t/p/w185/or06FN3Dka5tukK1e9sl16pB3iy.jpg",  // Wolf of Wall St
  "https://image.tmdb.org/t/p/w185/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",  // Pulp Fiction
  "https://image.tmdb.org/t/p/w185/lynsHpKu3537favCGPM3K4z8b7p.jpg",  // Fight Club
  "https://image.tmdb.org/t/p/w185/hek3koDUyRQk7FIhPXsa6mT2Zc3.jpg",  // Parasite
  "https://image.tmdb.org/t/p/w185/cezQsG1cPOqx2I3tmIGBB9RTKmp.jpg",  // La La Land
];

/* Duplicate for seamless loop */
const ALL_POSTERS = [...POSTER_URLS, ...POSTER_URLS];

/* ── Slanted infinite poster strip ────────────────── */
const PosterStrip = ({ reverse = false, delay = 0 }) => {
  const [paused, setPaused] = useState(false);
  const duration = 28;

  return (
    <div
      style={{
        overflow: "hidden",
        width: "100%",
        maskImage: "linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%)",
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        style={{
          display: "flex",
          gap: "10px",
          width: "max-content",
          animation: `${reverse ? "scrollLeft" : "scrollRight"} ${duration}s linear ${paused ? "paused" : "running"} infinite`,
          animationDelay: `-${delay}s`,
        }}
      >
        {ALL_POSTERS.map((src, i) => (
          <div
            key={i}
            style={{
              width: "72px",
              height: "108px",
              flexShrink: 0,
              borderRadius: "8px",
              overflow: "hidden",
              boxShadow: "0 4px 16px rgba(0,0,0,0.6)",
              border: "1px solid rgba(255,255,255,0.06)",
              transition: "transform 0.25s ease, box-shadow 0.25s ease",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = "scale(1.06)";
              e.currentTarget.style.boxShadow = "0 8px 24px rgba(168,85,247,0.35)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.6)";
            }}
          >
            <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} draggable={false} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── Poster Wall Cell (top-right) ──────────────────── */
const PosterWall = () => (
  <div
    style={{
      width: "100%", height: "100%",
      borderRadius: "20px",
      overflow: "hidden",
      background: "#07070f",
      position: "relative",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
    }}
  >
    {/* Slanted container */}
    <div
      style={{
        transform: "rotate(-8deg) scale(1.18)",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        pointerEvents: "none",   // outer: pass through
      }}
    >
      <div style={{ pointerEvents: "all" }}><PosterStrip reverse={false} delay={0}  /></div>
      <div style={{ pointerEvents: "all" }}><PosterStrip reverse={true}  delay={10} /></div>
      <div style={{ pointerEvents: "all" }}><PosterStrip reverse={false} delay={5}  /></div>
    </div>

    {/* dim overlay edges */}
    <div style={{
      position: "absolute", inset: 0,
      background: "radial-gradient(ellipse 90% 90% at 50% 50%, transparent 40%, rgba(7,7,15,0.7) 100%)",
      pointerEvents: "none",
    }} />

    {/* Label */}
    <div style={{
      position: "absolute",
      bottom: "14px", left: "50%",
      transform: "translateX(-50%)",
      fontSize: "9px",
      fontWeight: 700,
      letterSpacing: "3px",
      textTransform: "uppercase",
      color: "rgba(255,255,255,0.25)",
      fontFamily: "'paraFont',sans-serif",
      whiteSpace: "nowrap",
    }}>
      hover to pause · scroll to explore
    </div>
  </div>
);

/* ── Stat counter ──────────────────────────────────── */
const StatBubble = ({ value, label }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
    <span style={{ fontSize: "clamp(28px,3vw,44px)", fontWeight: 800, fontFamily: "'headingFont',sans-serif", color: "white", lineHeight: 1 }}>
      {value}
    </span>
    <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", fontFamily: "'paraFont',sans-serif", textAlign: "center" }}>
      {label}
    </span>
  </div>
);

/* ── Flip card wrapper ─────────────────────────────── */
const FlipCard = ({ front, back }) => {
  const [flipped, setFlipped] = useState(false);
  return (
    <div
      style={{ width: "100%", height: "100%", perspective: "900px", cursor: "pointer" }}
      onClick={() => setFlipped(f => !f)}
    >
      <div
        style={{
          width: "100%", height: "100%",
          position: "relative",
          transformStyle: "preserve-3d",
          transition: "transform 0.65s cubic-bezier(0.16,1,0.3,1)",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden" }}>{front}</div>
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>{back}</div>
      </div>
    </div>
  );
};

/* ── Cell base style ───────────────────────────────── */
const cell = (extra = {}) => ({
  borderRadius: "20px",
  background: "rgba(255,255,255,0.03)",
  border: "1px solid rgba(255,255,255,0.07)",
  backdropFilter: "blur(12px)",
  overflow: "hidden",
  padding: "28px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  ...extra,
});

/* ── About page ────────────────────────────────────── */
const About = () => {
  /* Tilt effect for "absolute cinema" image */
  const imgRef = useRef(null);
  const handleImgMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 18;
    const y = ((e.clientY - rect.top)  / rect.height - 0.5) * -18;
    e.currentTarget.style.transform = `perspective(600px) rotateX(${y}deg) rotateY(${x}deg) scale(1.04)`;
  };
  const handleImgLeave = (e) => {
    e.currentTarget.style.transform = "perspective(600px) rotateX(0deg) rotateY(0deg) scale(1)";
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(160deg,#07070f 0%,#0f0a1a 60%,#07070f 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "100px 32px 60px",
      }}
    >
      <style>{`
        @keyframes scrollRight {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        @keyframes scrollLeft {
          from { transform: translateX(-50%); }
          to   { transform: translateX(0); }
        }
        .bento-cell-hover {
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
        }
        .bento-cell-hover:hover {
          transform: translateY(-3px);
          box-shadow: 0 16px 48px rgba(0,0,0,0.4);
          border-color: rgba(168,85,247,0.2) !important;
        }
      `}</style>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gridTemplateRows: "260px 200px 220px",
          gap: "16px",
          width: "100%",
          maxWidth: "1100px",
          fontFamily: "'paraFont',sans-serif",
          color: "white",
        }}
      >
        {/* ── A1: Absolute Cinema image (left, row-span 2) ── */}
        <div
          className="bento-cell-hover"
          style={{ ...cell({ padding: 0 }), gridRow: "1 / 3" }}
        >
          <div
            ref={imgRef}
            style={{ width: "100%", height: "100%", transition: "transform 0.18s ease", cursor: "crosshair" }}
            onMouseMove={handleImgMove}
            onMouseLeave={handleImgLeave}
          >
            <img
              src={absoluteCinema}
              alt="Absolute Cinema"
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block" }}
            />
          </div>
        </div>

        {/* ── B1: Top-right — POSTER WALL ──────────────── */}
        <div
          style={{
            gridColumn: "2 / 4",
            borderRadius: "20px",
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <PosterWall />
        </div>

        {/* ── A2 + B2: Quote + Flip card (row 2) ──────── */}
        <div className="bento-cell-hover" style={cell({ gridColumn: "2 / 3", justifyContent: "flex-start" })}>
          <p style={{ fontSize: "19px", fontWeight: 500, lineHeight: 1.65, color: "rgba(255,255,255,0.85)" }}>
            Most of us don't really forget movies —<br />
            <span style={{ color: "rgba(168,85,247,0.9)", fontStyle: "italic" }}>
              we forget the feelings they gave us.
            </span>
          </p>
          <p style={{ marginTop: "14px", fontSize: "12px", color: "rgba(255,255,255,0.25)", letterSpacing: "1px", textTransform: "uppercase" }}>
            This platform was built to change that
          </p>
        </div>

        {/* Flip card: hover reveals stats */}
        <div style={{ gridColumn: "3 / 4" }}>
          <FlipCard
            front={
              <div className="bento-cell-hover" style={cell({ height: "100%", justifyContent: "center", alignItems: "center", gap: "8px", cursor: "pointer" })}>
                <span style={{ fontSize: "42px" }}>💖</span>
                <p style={{ fontSize: "14px", textAlign: "center", color: "rgba(255,255,255,0.55)", lineHeight: 1.6 }}>
                  Because some films are not meant to be scrolled past
                </p>
                <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.2)", marginTop: "8px", letterSpacing: "1px" }}>
                  CLICK TO FLIP
                </p>
              </div>
            }
            back={
              <div style={{
                ...cell({ height: "100%", justifyContent: "space-around", alignItems: "center", flexDirection: "row" }),
                background: "rgba(168,85,247,0.08)",
                border: "1px solid rgba(168,85,247,0.2)",
              }}>
                <StatBubble value="1M+" label="Movies in DB" />
                <div style={{ width: "1px", height: "50px", background: "rgba(255,255,255,0.1)" }} />
                <StatBubble value="∞"  label="Mood Folders" />
                <div style={{ width: "1px", height: "50px", background: "rgba(255,255,255,0.1)" }} />
                <StatBubble value="0₹" label="Always Free" />
              </div>
            }
          />
        </div>

        {/* ── Row 3: Full-width text + two small cells ─ */}
        <div className="bento-cell-hover" style={cell({ gridColumn: "1 / 2" })}>
          <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.6)", lineHeight: 1.8 }}>
            Whether it's a late-night comfort film,<br />
            a mind-bending sci-fi,<br />
            a soft romance, or a movie that changed<br />
            how you see life —
          </p>
          <p style={{ marginTop: "10px", fontSize: "15px", fontWeight: 600, color: "white" }}>
            this is where you keep them all safe.
          </p>
        </div>

        {/* Drag & drop feature highlight */}
        <div
          className="bento-cell-hover"
          style={{
            ...cell({ justifyContent: "center", alignItems: "center", gap: "16px" }),
            background: "linear-gradient(135deg,rgba(168,85,247,0.12),rgba(124,58,237,0.08))",
            border: "1px solid rgba(168,85,247,0.18)",
          }}
        >
          <div style={{
            width: "52px", height: "52px", borderRadius: "16px",
            background: "linear-gradient(135deg,#a855f7,#7c3aed)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "24px",
            boxShadow: "0 8px 24px rgba(168,85,247,0.35)",
          }}>
            🎞️
          </div>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontWeight: 700, fontSize: "15px" }}>Drag &amp; Drop</p>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px", marginTop: "4px" }}>
              Search a movie → drag it to a mood folder
            </p>
          </div>
        </div>

        {/* Built with love */}
        <div
          className="bento-cell-hover"
          style={{
            ...cell({ justifyContent: "center", alignItems: "center", gap: "10px" }),
            background: "rgba(255,255,255,0.02)",
          }}
        >
          <span style={{ fontSize: "36px" }}>✨</span>
          <p style={{ fontWeight: 600, fontSize: "14px", textAlign: "center", color: "rgba(255,255,255,0.6)" }}>
            Built with love<br />for cinema lovers
          </p>
          <div style={{
            marginTop: "6px",
            padding: "4px 14px",
            borderRadius: "100px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            fontSize: "10px",
            color: "rgba(255,255,255,0.25)",
            letterSpacing: "1.5px",
            textTransform: "uppercase",
          }}>
            CinePocket © 2025
          </div>
        </div>

      </div>
    </div>
  );
};

export default About;