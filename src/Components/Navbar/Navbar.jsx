import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import MiniWishlist from "../miniwishlist/miniwishlist";

const NAV_LINKS = [
  { to: "/",        label: "Home"     },
  { to: "/movies",  label: "Movies"   },
  { to: "/about",   label: "About"    },
  { to: "/wishlist",label: "Wishlist" },
];

const Navbar = () => {
  const [showWishlist, setShowWishlist] = useState(false);
  const [scrolled,     setScrolled]     = useState(false);
  const location  = useLocation();
  const navigate  = useNavigate();

  const isDraggingRef = useRef(false);
  const hideTimerRef  = useRef(null);

  /* ── Shrink navbar on scroll ─────────────────────── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ── Global drag awareness ───────────────────────── */
  const handleGlobalDragStart = () => {
    isDraggingRef.current = true;
    setShowWishlist(true);
  };
  const handleGlobalDragEnd = () => {
    isDraggingRef.current = false;
    hideTimerRef.current = setTimeout(() => setShowWishlist(false), 700);
  };
  const handleMouseEnterWishlist = () => {
    clearTimeout(hideTimerRef.current);
    setShowWishlist(true);
  };
  const handleMouseLeaveWishlist = () => {
    if (!isDraggingRef.current)
      hideTimerRef.current = setTimeout(() => setShowWishlist(false), 200);
  };

  const isActive = (path) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <div onDragStart={handleGlobalDragStart} onDragEnd={handleGlobalDragEnd}>
      <nav
        style={{
          position: "fixed",
          top: scrolled ? "12px" : "20px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          padding: scrolled ? "10px 24px" : "12px 28px",
          borderRadius: "100px",
          background: scrolled
            ? "rgba(6, 6, 14, 0.88)"
            : "rgba(6, 6, 14, 0.65)",
          border: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "blur(24px) saturate(1.6)",
          WebkitBackdropFilter: "blur(24px) saturate(1.6)",
          boxShadow: scrolled
            ? "0 8px 40px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.05)"
            : "0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)",
          transition: "all 0.35s cubic-bezier(0.16,1,0.3,1)",
          minWidth: "620px",
          maxWidth: "860px",
          width: "auto",
        }}
      >
        {/* ── Logo ───────────────────────────────── */}
        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            textDecoration: "none",
            flexShrink: 0,
          }}
        >
          {/* Icon */}
          <div
            style={{
              width: "28px", height: "28px",
              borderRadius: "8px",
              background: "linear-gradient(135deg,#a855f7,#6d28d9)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "14px",
              boxShadow: "0 0 16px rgba(168,85,247,0.4)",
              flexShrink: 0,
            }}
          >
            🎬
          </div>
          <span
            style={{
              fontFamily: "'headingFont', sans-serif",
              fontSize: "16px",
              fontWeight: 700,
              color: "white",
              letterSpacing: "0.5px",
              whiteSpace: "nowrap",
            }}
          >
            CinePocket
          </span>
        </Link>

        {/* ── Divider ────────────────────────────── */}
        <div style={{ width: "1px", height: "20px", background: "rgba(255,255,255,0.1)", flexShrink: 0 }} />

        {/* ── Nav links ──────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", gap: "2px" }}>
          {NAV_LINKS.map(({ to, label }) => {
            const active = isActive(to);
            const isWishlist = to === "/wishlist";

            const linkContent = (
              <span
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "7px 16px",
                  borderRadius: "100px",
                  fontSize: "13px",
                  fontWeight: active ? 600 : 400,
                  fontFamily: "'paraFont', sans-serif",
                  color: active ? "white" : "rgba(255,255,255,0.5)",
                  background: active
                    ? "rgba(168,85,247,0.18)"
                    : "transparent",
                  border: active
                    ? "1px solid rgba(168,85,247,0.3)"
                    : "1px solid transparent",
                  textDecoration: "none",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={e => {
                  if (!active) {
                    e.currentTarget.style.color = "rgba(255,255,255,0.85)";
                    e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                  }
                }}
                onMouseLeave={e => {
                  if (!active) {
                    e.currentTarget.style.color = "rgba(255,255,255,0.5)";
                    e.currentTarget.style.background = "transparent";
                  }
                }}
              >
                {active && (
                  <span
                    style={{
                      width: "5px", height: "5px",
                      borderRadius: "50%",
                      background: "#a855f7",
                      boxShadow: "0 0 8px rgba(168,85,247,0.8)",
                      flexShrink: 0,
                    }}
                  />
                )}
                {label}
                {isWishlist && (
                  <span
                    style={{
                      fontSize: "9px",
                      padding: "1px 6px",
                      borderRadius: "100px",
                      background: "rgba(168,85,247,0.25)",
                      color: "rgba(168,85,247,0.9)",
                      border: "1px solid rgba(168,85,247,0.2)",
                      fontWeight: 600,
                      letterSpacing: "0.5px",
                    }}
                  >
                    DROP
                  </span>
                )}
              </span>
            );

            if (isWishlist) {
              return (
                <div
                  key={to}
                  style={{ position: "relative" }}
                  onMouseEnter={handleMouseEnterWishlist}
                  onMouseLeave={handleMouseLeaveWishlist}
                  onDragOver={(e) => {
                    e.preventDefault();
                    clearTimeout(hideTimerRef.current);
                    setShowWishlist(true);
                  }}
                >
                  <Link to={to} style={{ textDecoration: "none" }}>
                    {linkContent}
                  </Link>
                  {showWishlist && (
                    <div style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, zIndex: 100 }}>
                      <MiniWishlist
                        onClose={() => setShowWishlist(false)}
                        onDragOver={(e) => e.preventDefault()}
                      />
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link key={to} to={to} style={{ textDecoration: "none" }}>
                {linkContent}
              </Link>
            );
          })}
        </div>

        {/* ── Right: Search shortcut ─────────────── */}
        <div style={{ flexShrink: 0 }}>
          <button
            onClick={() => navigate("/movies")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 16px",
              borderRadius: "100px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.35)",
              fontSize: "12px",
              fontFamily: "'paraFont', sans-serif",
              cursor: "pointer",
              transition: "all 0.2s",
              whiteSpace: "nowrap",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "rgba(255,255,255,0.09)";
              e.currentTarget.style.color = "rgba(255,255,255,0.6)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "rgba(255,255,255,0.05)";
              e.currentTarget.style.color = "rgba(255,255,255,0.35)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            Search movies
            <span
              style={{
                padding: "1px 6px",
                borderRadius: "4px",
                background: "rgba(255,255,255,0.06)",
                fontSize: "10px",
                letterSpacing: "0.3px",
              }}
            >
              ⌘K
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
