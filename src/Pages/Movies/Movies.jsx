import { useEffect, useState, useRef, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import Card2 from "../../Components/Card/Card2";

const BASE_URL = "https://api.themoviedb.org/3";
const API_KEY  = import.meta.env.VITE_TMDB_API_KEY;
const HISTORY_KEY = "cp_search_history";

const MAX_HISTORY = 5;

function getHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; }
  catch { return []; }
}
function pushHistory(query) {
  const prev = getHistory().filter(q => q.toLowerCase() !== query.toLowerCase());
  localStorage.setItem(HISTORY_KEY, JSON.stringify([query, ...prev].slice(0, MAX_HISTORY)));
}

/* Thin skeleton card */
const SkeletonCard = () => (
  <div className="w-52 flex-shrink-0 rounded-2xl overflow-hidden animate-pulse"
    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
    <div style={{ height: "288px", background: "rgba(255,255,255,0.06)" }} />
    <div style={{ padding: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
      <div style={{ height: "14px", borderRadius: "4px", background: "rgba(255,255,255,0.08)", width: "80%" }} />
      <div style={{ height: "10px", borderRadius: "4px", background: "rgba(255,255,255,0.05)", width: "50%" }} />
      <div style={{ height: "10px", borderRadius: "4px", background: "rgba(255,255,255,0.04)", width: "90%" }} />
    </div>
  </div>
);

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get("query") || "";

  const [input,        setInput]        = useState(queryParam);
  const [movies,       setMovies]       = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [mode,         setMode]         = useState(queryParam ? "search" : "trending"); // "trending" | "search"
  const [showHistory,  setShowHistory]  = useState(false);
  const [history,      setHistory]      = useState(getHistory);
  const [activeFilter, setActiveFilter] = useState("all");
  const inputRef = useRef(null);
  const historyRef = useRef(null);

  /* ── Close history on outside click ─────────────── */
  useEffect(() => {
    const handler = (e) => {
      if (historyRef.current && !historyRef.current.contains(e.target)) setShowHistory(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ── Keyboard shortcut ⌘K / Ctrl+K ─────────────── */
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  /* ── Fetch trending ─────────────────────────────── */
  const fetchTrending = useCallback(async () => {
    setLoading(true);
    setMode("trending");
    try {
      const res  = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`);
      const data = await res.json();
      // sort by rating desc
      const sorted = (data.results || []).sort((a, b) => b.vote_average - a.vote_average);
      setMovies(sorted);
    } finally { setLoading(false); }
  }, []);

  /* ── Fetch search ───────────────────────────────── */
  const fetchSearch = useCallback(async (q) => {
    if (!q.trim()) return;
    setLoading(true);
    setMode("search");
    try {
      const res  = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(q)}`);
      const data = await res.json();
      setMovies(data.results || []);
    } finally { setLoading(false); }
  }, []);

  /* ── On mount / url param change ───────────────── */
  useEffect(() => {
    if (queryParam) {
      setInput(queryParam);
      fetchSearch(queryParam);
    } else {
      fetchTrending();
    }
  }, [queryParam]);

  /* ── Submit search ──────────────────────────────── */
  function handleSearch(q = input) {
    const trimmed = q.trim();
    if (!trimmed) return;
    pushHistory(trimmed);
    setHistory(getHistory());
    setShowHistory(false);
    setSearchParams({ query: trimmed });
    fetchSearch(trimmed);
  }

  function clearSearch() {
    setSearchParams({});
    setInput("");
    fetchTrending();
  }

  /* ── Filter helpers ─────────────────────────────── */
  const FILTERS = [
    { id: "all",    label: "All"         },
    { id: "top",    label: "Top Rated"   },
    { id: "recent", label: "Recent"      },
  ];

  const filteredMovies = (() => {
    let m = [...movies];
    if (activeFilter === "top")    m = m.sort((a, b) => b.vote_average - a.vote_average);
    if (activeFilter === "recent") m = m.sort((a, b) => new Date(b.release_date) - new Date(a.release_date));
    return m;
  })();

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(160deg,#07070f 0%,#0f0a1a 50%,#070d0f 100%)",
        paddingTop: "100px",
        paddingBottom: "60px",
        color: "white",
      }}
    >
      {/* ── Search hero area ─────────────────────── */}
      <div style={{ maxWidth: "780px", margin: "0 auto", padding: "40px 24px 32px" }}>
        <p
          style={{
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "3px",
            textTransform: "uppercase",
            color: "rgba(168,85,247,0.8)",
            marginBottom: "12px",
            fontFamily: "'paraFont',sans-serif",
          }}
        >
          {mode === "trending" ? "🔥 Now Trending" : "🔍 Search Results"}
        </p>
        <h1
          style={{
            fontFamily: "'headingFont',sans-serif",
            fontSize: "clamp(36px,5vw,64px)",
            lineHeight: 1,
            marginBottom: "28px",
            letterSpacing: "-1px",
          }}
        >
          {mode === "trending" ? "Trending This Week" : <>Results for <span style={{ color: "#a855f7" }}>"{queryParam}"</span></>}
        </h1>

        {/* ── Search input ─────────────────────── */}
        <div ref={historyRef} style={{ position: "relative" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "6px 6px 6px 20px",
              borderRadius: "100px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              backdropFilter: "blur(16px)",
              transition: "border-color 0.2s",
            }}
            onFocus={() => {}}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" style={{ flexShrink: 0 }}>
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>

            <input
              ref={inputRef}
              type="text"
              value={input}
              placeholder="Search any movie, director, genre…"
              onFocus={() => setShowHistory(true)}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") handleSearch();
                if (e.key === "Escape") { setShowHistory(false); inputRef.current?.blur(); }
              }}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "white",
                fontSize: "15px",
                fontFamily: "'paraFont',sans-serif",
              }}
            />

            {input && (
              <button
                onClick={clearSearch}
                style={{
                  background: "rgba(255,255,255,0.08)",
                  border: "none",
                  borderRadius: "50%",
                  width: "22px", height: "22px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "rgba(255,255,255,0.5)",
                  cursor: "pointer",
                  fontSize: "12px",
                  flexShrink: 0,
                }}
              >
                ✕
              </button>
            )}

            <button
              onClick={() => handleSearch()}
              style={{
                padding: "10px 24px",
                borderRadius: "100px",
                background: "linear-gradient(135deg,#a855f7,#7c3aed)",
                color: "white",
                border: "none",
                fontSize: "13px",
                fontFamily: "'paraFont',sans-serif",
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 4px 20px rgba(168,85,247,0.35)",
                flexShrink: 0,
                transition: "transform 0.15s, box-shadow 0.15s",
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.04)"; e.currentTarget.style.boxShadow = "0 6px 26px rgba(168,85,247,0.55)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(168,85,247,0.35)"; }}
            >
              Search
            </button>
          </div>

          {/* ── Search history dropdown ─────────── */}
          {showHistory && history.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                left: 0, right: 0,
                background: "rgba(10,10,18,0.95)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "16px",
                backdropFilter: "blur(24px)",
                overflow: "hidden",
                zIndex: 100,
                boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
              }}
            >
              <div style={{ padding: "10px 16px 6px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", fontFamily: "'paraFont',sans-serif" }}>
                  Recent Searches
                </span>
                <button
                  onClick={() => { localStorage.removeItem(HISTORY_KEY); setHistory([]); setShowHistory(false); }}
                  style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", fontSize: "11px", cursor: "pointer", fontFamily: "'paraFont',sans-serif" }}
                >
                  Clear all
                </button>
              </div>
              {history.map((q, i) => (
                <button
                  key={i}
                  onClick={() => { setInput(q); handleSearch(q); }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px 16px",
                    background: "transparent",
                    border: "none",
                    color: "rgba(255,255,255,0.7)",
                    fontSize: "14px",
                    fontFamily: "'paraFont',sans-serif",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2">
                    <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4"/>
                  </svg>
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Results area ─────────────────────────── */}
      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 32px" }}>

        {/* ── Filter chips ─────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", gap: "8px" }}>
            {FILTERS.map(f => (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                style={{
                  padding: "6px 18px",
                  borderRadius: "100px",
                  fontSize: "12px",
                  fontFamily: "'paraFont',sans-serif",
                  fontWeight: activeFilter === f.id ? 600 : 400,
                  background: activeFilter === f.id ? "rgba(168,85,247,0.2)" : "rgba(255,255,255,0.04)",
                  border: activeFilter === f.id ? "1px solid rgba(168,85,247,0.4)" : "1px solid rgba(255,255,255,0.07)",
                  color: activeFilter === f.id ? "rgba(168,85,247,1)" : "rgba(255,255,255,0.45)",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
          {!loading && (
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", fontFamily: "'paraFont',sans-serif" }}>
              {filteredMovies.length} titles
            </span>
          )}
        </div>

        {/* ── Cards grid ───────────────────────── */}
        {loading ? (
          <div style={{ display: "grid", gap: "24px", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))" }}>
            {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredMovies.length === 0 ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: "80px", gap: "16px" }}>
            <span style={{ fontSize: "64px" }}>🎞️</span>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "20px", fontWeight: 600 }}>No results found</p>
            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "14px" }}>Try a different search term</p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gap: "24px",
              gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))",
            }}
          >
            {filteredMovies.map(movie => (
              <Card2
                key={movie.id}
                image={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                Name={movie.title}
                rating={movie.vote_average}
                overview={movie.overview}
                certificate={movie.adult ? "18+" : "U/A"}
                movieId={movie.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
