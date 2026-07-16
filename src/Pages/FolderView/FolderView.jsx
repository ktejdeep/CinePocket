import React, { useState, useEffect, useRef } from 'react';
import { useWishlist } from '../../context/wishlistContest';
import { useParams, useNavigate } from 'react-router-dom';

const base_url = 'https://api.themoviedb.org/3';
const api_key  = import.meta.env.VITE_TMDB_API_KEY;

/* ── Same 3-D tilt card used in search results ── */
const FolderMovieCard = ({ movie, onRemove }) => {
  const cardRef = useRef(null);
  const [tilt,       setTilt]       = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [hovered,    setHovered]    = useState(false);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const { left, top, width, height } = card.getBoundingClientRect();
    const x = ((e.clientX - left) / width  - 0.5) * 24;
    const y = ((e.clientY - top)  / height - 0.5) * -24;
    setTilt({ x, y });
  };
  const handleMouseLeave = () => { setTilt({ x: 0, y: 0 }); setHovered(false); };
  const handleMouseEnter = () => setHovered(true);

  const handleDragStart = (e) => {
    e.dataTransfer.setData('movieId', String(movie.id));
    e.dataTransfer.effectAllowed = 'copy';
    setIsDragging(true);
  };
  const handleDragEnd = () => setIsDragging(false);

  const rating = movie.vote_average ?? 0;
  const stars  = Math.round((rating / 10) * 5);

  return (
    <div
      ref={cardRef}
      draggable="true"
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      style={{
        transform: `perspective(800px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) scale(${isDragging ? 0.93 : 1})`,
        transition: isDragging
          ? 'transform 0.1s ease'
          : 'transform 0.25s cubic-bezier(.03,.98,.52,.99)',
        boxShadow: isDragging
          ? '0 4px 20px rgba(0,0,0,0.6)'
          : `${tilt.x * -1.5}px ${tilt.y * 1.5}px 40px rgba(0,0,0,0.5)`,
      }}
      className="relative group w-52 flex-shrink-0 rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing"
    >
      {/* Poster */}
      <div className="relative h-72 w-full overflow-hidden">
        <img
          src={
            movie.poster_path
              ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
              : 'https://via.placeholder.com/500x750?text=No+Poster'
          }
          alt={movie.title}
          className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          draggable="false"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/30 to-transparent" />

        {/* Remove button */}
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(movie.id); }}
          className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 opacity-0 group-hover:opacity-100"
          style={{ background: 'rgba(239,68,68,0.85)', color: 'white', border: 'none', cursor: 'pointer' }}
          title="Remove from folder"
        >
          ✕
        </button>

        {/* Certificate */}
        <span className="absolute top-2 left-2 text-xs font-bold bg-yellow-400 text-gray-900 px-2 py-0.5 rounded-md shadow">
          {movie.adult ? '18+' : 'U/A'}
        </span>
      </div>

      {/* Info */}
      <div className="bg-gray-900/95 backdrop-blur-sm p-3 flex flex-col gap-1">
        <p className="text-white font-bold text-sm leading-tight line-clamp-2">{movie.title}</p>
        <div className="flex items-center gap-1">
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className={i < stars ? 'text-yellow-400' : 'text-gray-600'} style={{ fontSize: '11px' }}>★</span>
            ))}
          </div>
          <span className="text-gray-400 text-xs">{rating.toFixed(1)}</span>
        </div>
        <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed">{movie.overview}</p>
      </div>

      {/* Sheen */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.07) 0%, transparent 60%)' }}
      />
    </div>
  );
};

/* ── FolderView page ────────────────────────────── */
const FolderView = () => {
  const [movies,  setMovies]  = useState([]);
  const [loading, setLoading] = useState(true);

  const { folderId } = useParams();
  const { folders, addMovieToFolder, removeMovieFromFolder } = useWishlist();
  const navigate = useNavigate();

  const folder = folders.find((f) => f.id === folderId);

  useEffect(() => {
    if (!folder) { setLoading(false); return; }
    if (folder.movies.length === 0) { setMovies([]); setLoading(false); return; }

    setLoading(true);
    async function fetchMovies() {
      const results = await Promise.all(
        folder.movies.map(async (id) => {
          try {
            const res = await fetch(`${base_url}/movie/${id}?api_key=${api_key}`);
            return res.ok ? res.json() : null;
          } catch { return null; }
        })
      );
      setMovies(results.filter(Boolean));
      setLoading(false);
    }
    fetchMovies();
  }, [folder]);

  /* ── Drag-and-drop onto the folder view itself ── */
  const handleDragOver = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; };
  const handleDrop = (e) => {
    e.preventDefault();
    const movieId = e.dataTransfer.getData('movieId');
    if (movieId && folder) addMovieToFolder(folder.id, movieId);
  };

  const handleRemove = (movieId) => {
    if (!removeMovieFromFolder) return; // guard – see context note below
    removeMovieFromFolder(folderId, movieId);
  };

  if (!folder) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: '#07070f' }}>
        <span style={{ fontSize: '64px' }}>🗂️</span>
        <p className="text-white text-2xl font-bold">Folder not found</p>
        <button onClick={() => navigate('/wishlist')} style={{ color: 'rgba(168,85,247,1)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' }}>
          ← Back to Wishlist
        </button>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen w-full text-white"
      style={{
        background: 'linear-gradient(160deg, #07070f 0%, #0f0a1a 50%, #070d0f 100%)',
        paddingTop: '96px',
        paddingBottom: '60px',
      }}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* ── Header ─────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-8 mb-10">
        {/* Back button */}
        <button
          onClick={() => navigate('/wishlist')}
          className="flex items-center gap-2 mb-6 text-sm transition-opacity hover:opacity-80"
          style={{ color: 'rgba(255,255,255,0.4)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Back to Wishlist
        </button>

        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color: 'rgba(168,85,247,0.8)' }}>
              Mood Folder
            </p>
            <h1 className="text-5xl font-extrabold" style={{ fontFamily: "'headingFont', sans-serif", letterSpacing: '-1px' }}>
              {folder.name}
            </h1>
            <p className="mt-2 text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
              {movies.length} {movies.length === 1 ? 'film' : 'films'} · Drag more movies from search to add
            </p>
          </div>

          {/* Drop zone hint badge */}
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm"
            style={{
              background: 'rgba(168,85,247,0.1)',
              border: '1px dashed rgba(168,85,247,0.4)',
              color: 'rgba(168,85,247,0.8)',
            }}
          >
            🎬 Drop movies anywhere on this page
          </div>
        </div>
      </div>

      {/* ── Movie grid ─────────────────────────── */}
      <div className="max-w-7xl mx-auto px-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="w-14 h-14 rounded-full border-4 border-purple-500 border-t-transparent animate-spin" />
            <p className="text-gray-400 animate-pulse">Loading your films…</p>
          </div>
        ) : movies.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-32 gap-4 rounded-3xl"
            style={{ border: '2px dashed rgba(255,255,255,0.08)' }}
          >
            <span style={{ fontSize: '64px' }}>🎞️</span>
            <p className="text-xl font-bold text-white">No movies here yet</p>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Search for a movie and drag it onto this folder
            </p>
            <button
              onClick={() => navigate('/')}
              style={{
                marginTop: '8px',
                background: 'linear-gradient(135deg,#a855f7,#7c3aed)',
                color: 'white',
                border: 'none',
                padding: '12px 28px',
                borderRadius: '50px',
                cursor: 'pointer',
                fontSize: '14px',
                boxShadow: '0 4px 20px rgba(168,85,247,0.35)',
              }}
            >
              🔍 Find Movies
            </button>
          </div>
        ) : (
          <div
            className="grid gap-6"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}
          >
            {movies.map((movie) => (
              <FolderMovieCard
                key={movie.id}
                movie={movie}
                onRemove={handleRemove}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FolderView;