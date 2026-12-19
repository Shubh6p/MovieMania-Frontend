export default function MascotSvg({ size = '100%' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Left & Right Headphones with red glow */}
      <rect x="10" y="42" width="14" height="32" rx="7" fill="#dc2626" />
      <rect x="14" y="46" width="6" height="24" rx="3" fill="#ff3b3b" />
      <rect x="96" y="42" width="14" height="32" rx="7" fill="#dc2626" />
      <rect x="100" y="46" width="6" height="24" rx="3" fill="#ff3b3b" />

      {/* Top Headband */}
      <path
        d="M20 50 C20 20, 100 20, 100 50"
        stroke="#c4b5fd"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />

      {/* Little Antenna / Ears */}
      <circle cx="30" cy="24" r="9" fill="#e9d5ff" stroke="#c4b5fd" strokeWidth="3" />
      <circle cx="90" cy="24" r="9" fill="#e9d5ff" stroke="#c4b5fd" strokeWidth="3" />

      {/* Astronaut Helmet */}
      <rect x="22" y="24" width="76" height="62" rx="30" fill="#f8fafc" stroke="#c4b5fd" strokeWidth="3" />

      {/* Dark Visor */}
      <rect x="32" y="36" width="56" height="38" rx="18" fill="#111111" stroke="#333333" strokeWidth="2" />

      {/* Blinking Eyes */}
      <ellipse className="ai-mascot-eye" cx="47" cy="53" rx="5" ry="7" fill="#ffffff" />
      <ellipse className="ai-mascot-eye" cx="73" cy="53" rx="5" ry="7" fill="#ffffff" />

      {/* Cute Smile */}
      <path
        d="M54 63 Q60 68 66 63"
        stroke="#ff3b3b"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Body */}
      <rect x="38" y="84" width="44" height="24" rx="12" fill="#f8fafc" stroke="#c4b5fd" strokeWidth="3" />
      <circle cx="60" cy="96" r="5" fill="#dc2626" />
    </svg>
  );
}
