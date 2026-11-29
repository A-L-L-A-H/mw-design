import type {
  EmpireNavId,
  EmpirePillarId,
  NineWorldDescriptor,
} from "./empireWorldsData.js";

export function NavIcon({ id }: { id: EmpireNavId }) {
  switch (id) {
    case "home":
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M10 2.5L2.5 9h2.2v8h4v-4.8h2.6V17h4V9h2.2L10 2.5z" />
        </svg>
      );
    case "worlds":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M10 2.5l6.5 3.6v7.8L10 17.5l-6.5-3.6V6.1L10 2.5z" />
          <path d="M10 17.5V10m0 0L16.5 6.1M10 10L3.5 6.1" />
        </svg>
      );
    case "explore":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7.2" />
          <path d="M2.8 10h14.4M10 2.8a10 10 0 0 1 0 14.4M10 2.8a10 10 0 0 0 0 14.4" />
        </svg>
      );
    case "docs":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M5 2.8h7l3 3v11.4H5V2.8z" />
          <path d="M7.5 9h5M7.5 12h5M7.5 15h3" />
        </svg>
      );
    case "community":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="7.5" cy="7" r="2.6" />
          <circle cx="13.5" cy="8" r="2" />
          <path d="M3 16c.5-2.6 2.2-4 4.5-4s4 1.4 4.5 4M12.5 12.6c1.8.2 3.2 1.4 3.6 3.4" />
        </svg>
      );
    case "admin":
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M10 2.5l6 2.5v4.8c0 3.7-2.5 6.4-6 7.7-3.5-1.3-6-4-6-7.7V5l6-2.5z" />
          <path d="M7.5 10l1.8 1.8L13 8.1" />
        </svg>
      );
  }
}

export function PillarGlyph({ id }: { id: EmpirePillarId }) {
  switch (id) {
    case "knowledge":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          aria-hidden="true"
        >
          <path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z" />
        </svg>
      );
    case "wisdom":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
      );
    case "humanity":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" />
        </svg>
      );
    case "multiverse":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M12 3l8 4.5-8 4.5-8-4.5L12 3zM4 12l8 4.5 8-4.5M4 16.5L12 21l8-4.5" />
        </svg>
      );
    case "play":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="3" y="7" width="18" height="10" rx="4" />
          <path d="M8 10v4M6 12h4M15.5 11h.01M17.5 13h.01" />
        </svg>
      );
    case "open":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          aria-hidden="true"
        >
          <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
        </svg>
      );
  }
}

export function WorldEmblemVisual({ world }: { world: NineWorldDescriptor }) {
  if (world.artKind === "image" && world.artSrc) {
    return (
      <img
        src={world.artSrc}
        alt={`${world.name} visual artwork`}
        className="empire-world-art"
        referrerPolicy="no-referrer"
      />
    );
  }

  if (world.artKind === "moon" && world.artSrc) {
    return (
      <div className="empire-world-art-composite empire-world-art-moon">
        <img
          src={world.artSrc}
          alt="MOONWITNESS lunar archive artwork"
          className="empire-world-art"
          referrerPolicy="no-referrer"
        />
        <svg
          viewBox="0 0 140 120"
          className="empire-world-emblem-overlay"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="mw-moon-disc" cx="42%" cy="38%" r="55%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#dbe7ff" />
              <stop offset="100%" stopColor="#5a6c94" />
            </radialGradient>
          </defs>
          <circle
            cx="70"
            cy="58"
            r="39"
            fill="url(#mw-moon-disc)"
            opacity="0.92"
          />
          <circle cx="56" cy="44" r="9" fill="#445275" opacity="0.38" />
          <circle cx="84" cy="64" r="13" fill="#2d3856" opacity="0.32" />
          <circle cx="66" cy="76" r="6" fill="#445275" opacity="0.35" />
          <circle
            cx="70"
            cy="58"
            r="44"
            fill="none"
            stroke="#ffe600"
            strokeWidth="1.5"
            strokeDasharray="4 5"
            opacity="0.65"
          />
        </svg>
      </div>
    );
  }

  if (world.artKind === "arsy") {
    return (
      <div className="empire-world-art-composite empire-world-art-arsy">
        <svg
          viewBox="0 0 160 136"
          className="empire-world-emblem-svg"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="arsy-sky" cx="50%" cy="34%" r="72%">
              <stop offset="0%" stopColor="#aef9ff" />
              <stop offset="28%" stopColor="#00d8ff" />
              <stop offset="68%" stopColor="#0052cc" />
              <stop offset="100%" stopColor="#050b1f" />
            </radialGradient>
            <pattern
              id="arsy-dots"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.05" fill="#04122e" opacity="0.34" />
            </pattern>
          </defs>
          <rect width="160" height="136" fill="url(#arsy-sky)" />
          <rect width="160" height="136" fill="url(#arsy-dots)" />
          <g stroke="#ffffff" strokeWidth="1.4" opacity="0.45">
            <line x1="80" y1="36" x2="0" y2="0" />
            <line x1="80" y1="36" x2="40" y2="0" />
            <line x1="80" y1="36" x2="120" y2="0" />
            <line x1="80" y1="36" x2="160" y2="0" />
            <line x1="80" y1="36" x2="0" y2="62" />
            <line x1="80" y1="36" x2="160" y2="62" />
          </g>
          <circle
            cx="80"
            cy="36"
            r="13"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.2"
          />
          <circle
            cx="80"
            cy="36"
            r="24"
            fill="none"
            stroke="#c4fcff"
            strokeWidth="2.6"
            strokeDasharray="18 5"
          />
          <circle
            cx="80"
            cy="36"
            r="37"
            fill="none"
            stroke="#00f0ff"
            strokeWidth="2.4"
            strokeDasharray="24 6"
          />
          <circle
            cx="80"
            cy="36"
            r="51"
            fill="none"
            stroke="#05060b"
            strokeWidth="2.2"
            strokeDasharray="12 7"
            opacity="0.65"
          />
          <circle
            cx="80"
            cy="36"
            r="54"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeDasharray="20 9"
            opacity="0.85"
          />
          <path
            d="M0 136 L0 112 L18 112 L18 102 L34 102 L34 118 L126 118 L126 98 L142 98 L142 110 L160 110 L160 136 Z"
            fill="#05060b"
          />
          <path
            d="M80 24 L50 136 L110 136 Z"
            fill="#05060b"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M80 14 L80 136 M69 64 L91 64 M62 88 L98 88 M55 112 L105 112"
            stroke="#00f0ff"
            strokeWidth="2.4"
          />
          <path
            d="M69 64 L98 88 M91 64 L62 88 M62 88 L105 112 M98 88 L55 112"
            stroke="#ffffff"
            strokeWidth="1.9"
          />
          <circle
            cx="80"
            cy="34"
            r="6.5"
            fill="#ffffff"
            stroke="#05060b"
            strokeWidth="2"
          />
          <circle cx="24" cy="24" r="2.2" fill="#ffe600" />
          <circle cx="138" cy="28" r="2.6" fill="#ffffff" />
        </svg>
      </div>
    );
  }

  if (world.artKind === "human-pen") {
    return (
      <div className="empire-world-art-composite empire-world-art-pen">
        <svg
          viewBox="0 0 160 136"
          className="empire-world-emblem-svg"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="pen-burst" cx="46%" cy="56%" r="68%">
              <stop offset="0%" stopColor="#fff9b0" />
              <stop offset="38%" stopColor="#ffe600" />
              <stop offset="76%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#5c2800" />
            </radialGradient>
            <pattern
              id="pen-dots"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.15" fill="#05060b" opacity="0.22" />
            </pattern>
          </defs>
          <rect width="160" height="136" fill="url(#pen-burst)" />
          <rect width="160" height="136" fill="url(#pen-dots)" />
          <g stroke="#05060b" strokeWidth="2" opacity="0.72">
            <line x1="56" y1="98" x2="0" y2="12" />
            <line x1="56" y1="98" x2="36" y2="0" />
            <line x1="56" y1="98" x2="96" y2="0" />
            <line x1="56" y1="98" x2="160" y2="28" />
            <line x1="56" y1="98" x2="160" y2="86" />
            <line x1="56" y1="98" x2="0" y2="76" />
          </g>
          <path
            d="M6 124 C32 96, 66 96, 98 110 C120 119, 140 116, 158 102 L158 136 L6 136 Z"
            fill="#05060b"
          />
          <path
            d="M12 118 C40 94, 72 96, 102 108 C122 116, 140 112, 156 98"
            stroke="#ffffff"
            strokeWidth="3.2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M122 0 L152 24 L82 94 L46 106 L58 70 Z"
            fill="#05060b"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M114 22 L130 36 L86 80 L70 66 Z"
            fill="#ffe600"
            stroke="#05060b"
            strokeWidth="2"
          />
          <path
            d="M58 70 L82 94 L46 106 Z"
            fill="#ffffff"
            stroke="#05060b"
            strokeWidth="2.4"
          />
          <path d="M46 106 L64 88" stroke="#05060b" strokeWidth="2.6" />
          <circle cx="65" cy="87" r="3.4" fill="#05060b" />
          <polygon
            points="44,106 49,95 53,104 64,106 53,110 50,121 44,111 32,110"
            fill="#ffffff"
            stroke="#05060b"
            strokeWidth="1.5"
          />
          <circle cx="24" cy="48" r="4.5" fill="#05060b" />
          <circle cx="34" cy="36" r="2.2" fill="#05060b" />
          <circle cx="136" cy="76" r="3.5" fill="#05060b" />
        </svg>
      </div>
    );
  }

  if (world.artKind === "crayon" && world.artSrc) {
    return (
      <div className="empire-world-art-composite empire-world-art-crayon">
        <div className="empire-crayon-burst" aria-hidden="true" />
        <img
          src={world.artSrc}
          alt="CRAYON expressive mascot artwork"
          className="empire-world-art empire-world-art-contain"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  if (world.artKind === "sin-can") {
    return (
      <div className="empire-world-art-composite empire-world-art-sincan">
        <svg
          viewBox="0 0 160 136"
          className="empire-world-emblem-svg"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="sincan-light" cx="50%" cy="46%" r="68%">
              <stop offset="0%" stopColor="#e8ffff" />
              <stop offset="32%" stopColor="#00f0ff" />
              <stop offset="70%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#04101f" />
            </radialGradient>
            <pattern
              id="sincan-dots"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1" fill="#04101f" opacity="0.28" />
            </pattern>
          </defs>
          <rect width="160" height="136" fill="url(#sincan-light)" />
          <rect width="160" height="136" fill="url(#sincan-dots)" />
          <polygon points="80,58 58,0 102,0" fill="#ffffff" opacity="0.4" />
          <polygon points="80,58 14,0 38,0" fill="#a5f3fc" opacity="0.32" />
          <polygon points="80,58 122,0 146,0" fill="#a5f3fc" opacity="0.32" />
          <polygon
            points="80,10 85,24 98,28 85,32 80,46 75,32 62,28 75,24"
            fill="#ffe600"
            stroke="#05060b"
            strokeWidth="1.8"
          />
          <path
            d="M12 60 L78 68 L148 60 L140 120 L80 128 L20 120 Z"
            fill="#05060b"
            stroke="#00f0ff"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M18 52 C42 40, 66 44, 80 58 C94 44, 118 40, 142 52 L134 110 C112 98, 92 100, 80 112 C68 100, 48 98, 26 110 Z"
            fill="#f0fdff"
            stroke="#05060b"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M80 58 L80 112" stroke="#05060b" strokeWidth="3" />
          <g stroke="#0369a1" strokeWidth="2.3" strokeLinecap="round">
            <path d="M32 62 L68 66 M30 72 L68 76 M30 82 L68 86 M32 92 L66 95" />
            <path d="M92 66 L128 62 M92 76 L130 72 M92 86 L130 82 M94 95 L128 92" />
          </g>
          <path
            d="M80 108 L74 128 L80 123 L86 128 Z"
            fill="#ffe600"
            stroke="#05060b"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="empire-world-art-composite empire-world-art-mythos">
      <svg
        viewBox="0 0 160 136"
        className="empire-world-emblem-svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="mythos-aura" cx="50%" cy="44%" r="68%">
            <stop offset="0%" stopColor="#f5a3ff" />
            <stop offset="34%" stopColor="#c026d3" />
            <stop offset="72%" stopColor="#4c1d95" />
            <stop offset="100%" stopColor="#090212" />
          </radialGradient>
          <pattern
            id="mythos-dots"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1.1" fill="#05060b" opacity="0.32" />
          </pattern>
        </defs>
        <rect width="160" height="136" fill="url(#mythos-aura)" />
        <rect width="160" height="136" fill="url(#mythos-dots)" />
        <circle
          cx="80"
          cy="54"
          r="46"
          fill="none"
          stroke="#f0abfc"
          strokeWidth="2"
          strokeDasharray="7 5"
          opacity="0.82"
        />
        <polygon
          points="80,6 130,54 80,102 30,54"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
          opacity="0.6"
        />
        <path
          d="M16 14 L34 36 L24 44 L44 74"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M144 12 L126 36 L136 44 L118 74"
          fill="none"
          stroke="#f0abfc"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M80 14 C52 16, 36 46, 20 136 L140 136 C124 46, 108 16, 80 14 Z"
          fill="#05060b"
          stroke="#f0abfc"
          strokeWidth="3"
        />
        <path
          d="M46 136 C54 100, 62 88, 80 86 C98 88, 106 100, 114 136"
          fill="none"
          stroke="#a855f7"
          strokeWidth="2.6"
        />
        <path
          d="M36 136 L58 84 M124 136 L102 84"
          stroke="#7e22ce"
          strokeWidth="2.2"
        />
        <path
          d="M58 46 C62 28, 98 28, 102 46 C98 72, 88 82, 80 84 C72 82, 62 72, 58 46 Z"
          fill="#090212"
          stroke="#e879f9"
          strokeWidth="2.4"
        />
        <path d="M64 52 L77 56 L66 60 Z" fill="#ffffff" />
        <path d="M96 52 L83 56 L94 60 Z" fill="#ffffff" />
        <circle cx="71" cy="56" r="2" fill="#00e5ff" />
        <circle cx="89" cy="56" r="2" fill="#00e5ff" />
      </svg>
    </div>
  );
}
