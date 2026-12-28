export function DingDongLogo({ size = 32, showText = true }: { size?: number; showText?: boolean }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.35 }}>
      <style>{`
        @keyframes dingSwing {
          0%, 50%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(22deg); }
        }
        @keyframes dongSwing {
          0%, 50%, 100% { transform: rotate(0deg); }
          75% { transform: rotate(-22deg); }
        }
        .dd-left {
          transform-origin: 25px 15px;
          animation: dingSwing 1.6s ease-in-out infinite;
        }
        .dd-right {
          transform-origin: 39px 15px;
          animation: dongSwing 1.6s ease-in-out infinite;
        }
      `}</style>
      <svg width={size} height={size} viewBox="0 0 68 68" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="ddGrad" x1="4" y1="60" x2="60" y2="4" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff2a55" />
            <stop offset="50%" stopColor="#9b5de5" />
            <stop offset="100%" stopColor="#0095f6" />
          </linearGradient>
          <linearGradient id="ddDepth" x1="4" y1="64" x2="64" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#990f2b" />
            <stop offset="100%" stopColor="#004499" />
          </linearGradient>
          <linearGradient id="ddGloss" x1="32" y1="4" x2="32" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <radialGradient id="ball3d" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="65%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#94a3b8" />
          </radialGradient>
        </defs>

        {/* Flat 2D Squircle (Single Color) */}
        <rect x="4" y="4" width="56" height="56" rx="16" fill="#0095f6" />

        {/* Top pivot bar */}
        <line x1="18" y1="15" x2="46" y2="15" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />

        {/* Left 3D swinging ball (Ding) */}
        <g className="dd-left">
          <line x1="25" y1="15" x2="25" y2="38" stroke="rgba(255,255,255,0.9)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="25" cy="43" r="6.8" fill="url(#ball3d)" />
        </g>

        {/* Right 3D swinging ball (Dong) */}
        <g className="dd-right">
          <line x1="39" y1="15" x2="39" y2="38" stroke="rgba(255,255,255,0.9)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="39" cy="43" r="6.8" fill="url(#ball3d)" />
        </g>
      </svg>
      {showText && (
        <span
          style={{
            fontFamily: "'Outfit', system-ui, sans-serif",
            fontSize: size * 0.88,
            fontWeight: 800,
            letterSpacing: -1.2,
            color: '#f5f5f5',
            lineHeight: 1,
          }}
        >
          dingdong
        </span>
      )}
    </div>
  );
}
