import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './hero.css';

/* ── Popular poster images pulled from TMDB CDN ── */
const POSTERS = [
  'https://image.tmdb.org/t/p/w342/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg', // Inception
  'https://image.tmdb.org/t/p/w342/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg', // The Shining
  'https://image.tmdb.org/t/p/w342/3bhkrj58Vtu7enYsLegHnDk7a2F.jpg', // The Godfather
  'https://image.tmdb.org/t/p/w342/saHP97rTPS5eLmrLQEcANmKrsFl.jpg', // Interstellar
  'https://image.tmdb.org/t/p/w342/1hRoyzDtpgMU7Dz4JF22RANzQO7.jpg', // Oppenheimer
];

/* Generate stable random particles */
const PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  size: `${1 + Math.random() * 2.5}px`,
  duration: `${8 + Math.random() * 16}s`,
  delay: `${-Math.random() * 20}s`,
  opacity: 0.3 + Math.random() * 0.5,
}));

const Hero = () => {
  const heroRef = useRef(null);
  const cardsRef = useRef(null);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  /* ── Mouse parallax ────────────────────────────── */
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!heroRef.current || !cardsRef.current) return;
      const { clientX, clientY, currentTarget } = e;
      const { width, height } = currentTarget.getBoundingClientRect();
      const x = (clientX / width  - 0.5) * 2; // -1 to 1
      const y = (clientY / height - 0.5) * 2;

      // Cards layer
      cardsRef.current.style.transform =
        `translate(${x * -18}px, ${y * -12}px)`;

      // Move individual floating cards for depth
      const cards = cardsRef.current.querySelectorAll('.floating-card');
      cards.forEach((card, i) => {
        const depth = 0.3 + i * 0.15;
        card.style.transform = `translateX(${x * -24 * depth}px) translateY(${y * -16 * depth}px)`;
      });
    };

    const el = heroRef.current;
    if (el) el.addEventListener('mousemove', handleMouseMove);
    return () => { if (el) el.removeEventListener('mousemove', handleMouseMove); };
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    if (!search.trim()) return;
    navigate(`/search?query=${encodeURIComponent(search.trim())}`);
  }

  return (
    <div className="herosec" ref={heroRef}>

      {/* ── Atmospheric layers ────────────────────── */}
      <div className="hero-aurora" />
      <div className="hero-grid" />
      <div className="lens-flare" />

      {/* ── Floating particles ────────────────────── */}
      <div className="hero-particles">
        {PARTICLES.map((p) => (
          <div
            key={p.id}
            className="particle"
            style={{
              left: p.left,
              bottom: '-10px',
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              animationDuration: p.duration,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      {/* ── Floating 3-D movie poster cards ──────── */}
      <div className="floating-cards-container" ref={cardsRef}>
        {POSTERS.map((src, i) => (
          <div key={i} className={`floating-card fc-${i + 1}`}>
            <img src={src} alt="movie poster" loading="lazy" />
          </div>
        ))}
      </div>

      {/* ── Hero content ─────────────────────────── */}
      <div
        className="relative z-10 flex flex-col justify-center h-screen px-16 max-w-3xl"
        style={{ paddingTop: '80px' }}
      >
        {/* Badge */}
        <div
          className="hero-sub inline-flex items-center gap-2 mb-8 self-start px-4 py-1.5 rounded-full border text-xs font-semibold tracking-widest uppercase"
          style={{
            borderColor: 'rgba(168,85,247,0.4)',
            background: 'rgba(168,85,247,0.1)',
            color: 'rgba(168,85,247,1)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
          Your personal cinema vault
        </div>

        {/* Giant heading */}
        <h1
          className="maintext text-glow text-white leading-none mb-6 select-none"
          style={{ fontSize: 'clamp(72px, 9vw, 132px)' }}
        >
          <span className="hero-title-word block">SAVE</span>
          <span className="hero-title-word block" style={{ color: 'var(--maincolor)' }}>MY</span>
          <span className="hero-title-word block">NAME!</span>
        </h1>

        {/* Sub-text */}
        <p
          className="hero-sub font-[paraFont] mb-10"
          style={{ color: 'rgba(255,255,255,0.55)', fontSize: '18px', lineHeight: 1.7, maxWidth: '480px' }}
        >
          Collect, curate and organise every film you love — drag &amp; drop into mood folders, search anything.
        </p>

        {/* Inline search */}
        <form
          onSubmit={handleSearch}
          className="hero-sub flex items-center gap-3 mb-10"
          style={{ maxWidth: '480px' }}
        >
          <div
            className="flex-1 flex items-center gap-3 px-5 py-3 rounded-full"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.15)',
              backdropFilter: 'blur(16px)',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Search any movie…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent outline-none font-[paraFont] text-white placeholder-white/30 text-sm"
            />
          </div>
          <button type="submit" className="hero-btn-primary" style={{ padding: '13px 28px', fontSize: '14px' }}>
            Search
          </button>
        </form>

        {/* CTA row */}
        <div className="hero-sub flex items-center gap-4 mb-14">
          <button
            className="hero-btn-secondary"
            onClick={() => navigate('/wishlist')}
            style={{ fontSize: '14px', padding: '12px 28px' }}
          >
            📁 My Wishlist
          </button>
        </div>

        {/* Stats bar */}
        <div className="hero-stats flex items-center gap-6 font-[paraFont]">
          {[
            { label: 'Movies in DB',   value: '1M+' },
            { label: 'Mood Folders',   value: '∞' },
            { label: 'Always Free',    value: '100%' },
          ].map((s, i) => (
            <React.Fragment key={s.label}>
              {i > 0 && <div className="stat-divider" />}
              <div>
                <div className="text-white font-bold text-xl">{s.value}</div>
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{s.label}</div>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── Scroll hint ──────────────────────────── */}
      <div
        className="scroll-indicator absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ color: 'rgba(255,255,255,0.3)' }}
      >
        <span className="font-[paraFont] text-xs tracking-widest uppercase">Scroll</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12l7 7 7-7"/>
        </svg>
      </div>

      {/* ── Vignette ─────────────────────────────── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 100% 100% at 50% 50%, transparent 40%, rgba(5,5,8,0.8) 100%)',
        }}
      />
    </div>
  );
};

export default Hero;