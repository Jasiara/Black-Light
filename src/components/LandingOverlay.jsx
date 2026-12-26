import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BEAM_LAYERS, softGlow } from '../utils/lightGradients';
import './LandingOverlay.css';

// When each stage starts, in ms after the tap
const TIMELINE = [
  ['beam', 650],
  ['flood', 2350],
  ['home', 3250],
];
const FADE_TO_HOME = 600;
const STILL_TIME = 1400; // how long the lit screen stays up for people who turned motion off

const ROOM_GLOW = { background: softGlow('130% 95% at 50% 30%', '66, 22, 140', 0.42, 1.8) };
const LENS_BLOOM = { background: softGlow('closest-side', '236, 220, 255', 0.95, 2.2) };
const LENS_HAZE = { background: softGlow('closest-side', '132, 66, 255', 0.5, 2.8) };

// Specks drifting in the beam: spread wider and dimmer the higher they are
const DUST = Array.from({ length: 16 }, (_, i) => {
  const height = 12 + ((i * 29) % 80);
  const sideways = ((((i * 37) % 33) - 16) / 16) * (0.1 + height * 0.0045);
  const size = i % 5 === 0 ? 2 : 1.3;
  return {
    left: `calc(50% + var(--torch) * ${sideways.toFixed(3)})`,
    bottom: `${height}%`,
    width: size,
    height: size,
    opacity: 0.75 - height * 0.006,
    animationDuration: `${6 + (i % 5) * 1.5}s`,
    animationDelay: `${-i * 1.3}s`,
  };
});

const GRIP_LINES = Array.from({ length: 9 }, (_, i) => 180 + i * 10);

const Flashlight = () => (
  <svg viewBox="0 0 120 330" className="lo-svg">
    <defs>
      <linearGradient id="lo-metal">
        <stop offset="0" stopColor="#0d0914" />
        <stop offset=".16" stopColor="#6d6088" />
        <stop offset=".3" stopColor="#352a4c" />
        <stop offset=".62" stopColor="#171021" />
        <stop offset=".86" stopColor="#44385e" />
        <stop offset="1" stopColor="#0d0914" />
      </linearGradient>
      <linearGradient id="lo-gold">
        <stop offset="0" stopColor="#6b4300" />
        <stop offset=".18" stopColor="#ffe7a3" />
        <stop offset=".4" stopColor="#ffc83d" />
        <stop offset=".72" stopColor="#a86e0a" />
        <stop offset=".88" stopColor="#ffd35f" />
        <stop offset="1" stopColor="#6b4300" />
      </linearGradient>
      <linearGradient id="lo-spill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a860ff" stopOpacity=".38" />
        <stop offset=".5" stopColor="#7c2bf0" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="lo-lens">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".45" stopColor="#ebdbff" />
        <stop offset=".8" stopColor="#a66bff" />
        <stop offset="1" stopColor="#6a2be0" />
      </radialGradient>
    </defs>

    {/* Tail and body */}
    <path d="M35 284h50v28q0 10-10 10h-30q-10 0-10-10z" fill="url(#lo-metal)" />
    <rect x="36" y="108" width="48" height="172" fill="url(#lo-metal)" />
    <rect x="34" y="278" width="52" height="7" rx="2" fill="url(#lo-gold)" />
    {GRIP_LINES.map((y) => (
      <rect key={y} x="36" y={y} width="48" height="4" fill="#07040c" opacity=".75" />
    ))}

    {/* Head */}
    <path d="M12 62L108 62L86 104L34 104Z" fill="url(#lo-metal)" />
    <rect x="34" y="103" width="52" height="7" rx="2" fill="url(#lo-gold)" />
    <path d="M6 16L114 16L109 58Q60 72 11 58Z" fill="url(#lo-metal)" />
    <path d="M11 56Q60 70 109 56L108 64Q60 78 12 64Z" fill="url(#lo-gold)" />
    <path className="lo-lit" d="M6 16L114 16L108 62L86 104L34 104L12 62Z" fill="url(#lo-spill)" />

    {/* Lens */}
    <ellipse cx="60" cy="16" rx="54" ry="10" fill="#20172f" stroke="#7d6f99" strokeWidth="1.5" />
    <ellipse cx="60" cy="16" rx="46" ry="7" fill="#3b1580" />
    <ellipse className="lo-lit" cx="60" cy="16" rx="46" ry="7" fill="url(#lo-lens)" />

    {/* Button */}
    <circle cx="60" cy="146" r="14" fill="#07040c" stroke="#7d6f99" strokeWidth="1.5" />
    <circle className="lo-button" cx="60" cy="146" r="10" />
  </svg>
);

const LandingOverlay = ({ onComplete }) => {
  const [stage, setStage] = useState('off');
  const dialogRef = useRef(null);
  const timers = useRef([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const after = (ms, action) => timers.current.push(setTimeout(action, ms));

  // A modal dialog keeps the keyboard and screen readers out of the page behind it
  useLayoutEffect(() => {
    const page = document.documentElement;
    const previousOverflow = page.style.overflow;
    if (!dialogRef.current.open) dialogRef.current.showModal();
    page.style.overflow = 'hidden';
    return () => {
      page.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => clearTimers, []);

  const goHome = () => {
    clearTimers();
    setStage('home');
    after(FADE_TO_HOME, onComplete);
  };

  const handleTap = () => {
    if (stage === 'off') {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setStage('beam');
        after(STILL_TIME, onComplete);
        return;
      }
      setStage('flicker');
      TIMELINE.forEach(([next, ms]) => after(ms, next === 'home' ? goHome : () => setStage(next)));
    } else if (stage === 'beam' || stage === 'flood') {
      goHome(); // a second tap skips the rest
    }
  };

  const handleCancel = (event) => {
    event.preventDefault();
    if (stage !== 'home') goHome();
  };

  return (
    <dialog ref={dialogRef} className="lo-root" data-stage={stage} aria-label="Black Light" onCancel={handleCancel}>
      <div className="lo-scene" aria-hidden="true">
        <div className="lo-room" style={ROOM_GLOW} />

        <div className="lo-beam">
          <div className="lo-beam-light">
            {BEAM_LAYERS.map((style) => (
              <div key={style.background} className="lo-beam-layer" style={style} />
            ))}
            {DUST.map((style) => (
              <span key={style.left + style.bottom} className="lo-dust" style={style} />
            ))}
          </div>
        </div>

        <div className="lo-torch">
          <Flashlight />
          <div className="lo-bloom" style={LENS_BLOOM} />
          <div className="lo-haze" style={LENS_HAZE} />
        </div>

        {/* Drawn after the flashlight so the glow around the lens stays behind the letters */}
        <div className="lo-name">
          <svg className="lo-stars" viewBox="4 1 40 34" fill="currentColor">
            <polygon points="24,7 26.12,15.88 35,18 26.12,20.12 24,29 21.88,20.12 13,18 21.88,15.88" />
            <polygon points="11,22 12.27,26.73 17,28 12.27,29.27 11,34 9.73,29.27 5,28 9.73,26.73" />
            <polygon points="37,2 38.27,6.73 43,8 38.27,9.27 37,14 35.73,9.27 31,8 35.73,6.73" />
          </svg>
          <span className="lo-black">Black</span>
          <span className="lo-light">Light</span>
        </div>

        <div className="lo-flood" />
        <span className="lo-hint">Tap to turn on the light</span>
      </div>

      <button type="button" className="lo-tap" onClick={handleTap} aria-label="Turn on the light" />
    </dialog>
  );
};

export default LandingOverlay;
