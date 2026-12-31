// Each path is on the same 16 × 16 pixel grid. Only the small utility
// symbols inherit the button colour. The dock sprites have their own inks.
const icons = {
  // The title cat uses a finer 32 × 32 grid for the whiskers and smile.
  cat: <g transform="scale(.5)">
    <path fill="#49323a" d="M3 4h4v1h1v1h1v1h1v1h1v1h10V8h1V7h1V6h1V5h1V4h4v2h1v9h1v8h-1v2h-2v1h-2v1h-2v1H8v-1H6v-1H4v-1H2v-2H1v-8h1V6h1z"/>
    <path fill="#ffeed7" d="M3 15h1v-5h24v5h1v1h1v7h-1v1h-2v1h-2v1h-2v1H9v-1H7v-1H5v-1H3v-1H2v-7h1z"/>
    {['#98766e', '#c6947b'].map((fur, i) => (
      <g key={fur} transform={i ? 'translate(32 0) scale(-1 1)' : undefined}>
        <path fill={fur} d="M4 5h3v1h1v1h1v1h1v1h1v1h2v4h-1v2h-2v1H7v1H2v-2h1V6h1z"/>
        <path fill="#ffa7ab" d="M4 7h1v1h1v1h1v1h1v1H7v1H5v1H4z"/>
        <path fill="#594045" opacity=".36" d="M9 12h1v2H9v1H8v-2h1z"/>
        <path fill="#352936" d="M9 18h2v1h1v1h-1v1H9v-1H8v-1h1z"/>
        <path fill="#ff9ca1" d="M6 21h2v1h1v1H8v1H6v-1H5v-1h1z"/>
        <path fill="#49323a" d="M0 19h4v1H0zm1 3h3v1H1zm1 2h3v1H2zm10-1h1v1h2v-1h1v1.5h-1v.5h-2v-1h-1z"/>
      </g>
    ))}
    <path fill="#763c41" d="M14.5 20h3v1.5h-1V23h-1v-1.5h-1z"/>
    <path fill="#e88c88" d="M15 20h2v1h-2z"/>
  </g>,
  tomato: <>
    <path fill="#592e33" d="M7 0h3v2h3v2h1v1h1v2h1v5h-1v2h-2v1h-2v1H5v-1H3v-1H1v-2H0V7h1V5h1V4h2V2h3z"/>
    <path fill="#cf4444" d="M3 5h10v1h1v1h1v5h-2v2h-3v1H6v-1H3v-1H2v-2H1V7h1V6h1z"/>
    <path fill="#ff7356" d="M3 5h9v1h1v5h-2v2H5v-1H2v-2H1V8h1V6h1z"/>
    <path fill="#43613c" d="M7 1h2v2h4v2h-3v1H9v1H7V6H6V5H3V3h4z"/>
    <path fill="#96c956" d="M8 1h1v3h3v1H8v1H7V5H5V4H4V3h3v1h1z"/>
    <path fill="#fff5cf" d="M3 7h2v1H4v1H3z"/>
    <path fill="#422434" d="M5 9h1v2H5zm6 0h1v2h-1zm-4 2h3v1H7z"/>
  </>,
  scene: <>
    <path fill="#674035" d="M1 2h14v1h1v10h-1v1H1v-1H0V3h1z"/>
    <path fill="#f8be71" d="M1 3h14v10H1z"/><path fill="#84d4e9" d="M2 4h12v8H2z"/>
    <path fill="#fff8ad" d="M10 5h2v2h-2z"/>
    <path fill="#367b62" d="M2 10h1V9h1V8h1V6h2v2h1v1h1v1h1v2H2z"/>
    <path fill="#8cc254" d="M2 11h5v-1h2V9h2V8h2v1h1v3H2z"/>
    <path fill="white" d="M5 6h2v2H5z"/>
  </>,
  sound: <>
    <path fill="#52334c" d="M5 4h3V3h4V2h3v10h-1v1h-3v-1h-1v-2h1V9h2V6h-3v1H7v7H6v1H2v-1H1v-3h1v-1h3z"/>
    <path fill="#b491e2" d="M6 5h3V4h4V3h1v2h-4v1H6zm-3 6h3v2H5v1H2v-2h1zm9-1h2v2h-3v-1h1z"/>
  </>,
  today: <>
    <path fill="#694232" d="M3 3h2V1h2v2h3V1h2v2h2v1h1v10h-1v1H2v-1H1V4h2z"/>
    <path fill="#fffefa" d="M2 6h12v8H2z"/>
    <path fill="#ef7659" d="M2 4h3v1h2V4h3v1h2V4h2v3H2z"/>
    <path fill="#609050" d="M5 10h2v1h1v-1h1V9h1V8h2v2h-1v1h-1v1H9v1H7v-1H6v-1H5z"/>
  </>,
  history: <>
    <path fill="#583232" d="M3 1h10v1h1v12H4v1H2V2h1z"/>
    <path fill="#cd7046" d="M3 2h10v9H3z"/><path fill="#ffb956" d="M5 2h8v9H5z"/>
    <path fill="#fff4c8" d="M4 12h9v1H4zM7 4h4v2H7z"/>
    <path fill="#c94644" d="M9 11h2v5h-1v-1H9z"/>
  </>,
  settings: <path fillRule="evenodd" d="M6 1h4v2h2V2h1v1h1v1h-1v2h2v4h-2v2h1v1h-1v1h-1v-1h-2v2H6v-2H4v1H3v-1H2v-1h1v-2H1V6h2V4H2V3h1V2h1v1h2zm0 5v1H5v2h1v1h1v1h2v-1h1V9h1V7h-1V6H9V5H7v1z"/>,
  speaker: <path d="M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1zm9 0h1v1h1v2h-1v1h-1zm2-3h1v1h1v2h1v4h-1v2h-1v1h-1v-2h1V5h-1z"/>,
  muted: <path d="M1 6h3V5h1V4h1V3h2v10H6v-1H5v-1H4v-1H1zm9 0h2v1h1V6h2v2h-1v1h1v2h-2v-1h-1v1h-2V9h1V8h-1z"/>,
  expand: <path d="M2 2h5v2H4v3H2zm7 0h5v5h-2V4H9zM2 9h2v3h3v2H2zm10 0h2v5H9v-2h3z"/>,
  shrink: <path d="M5 2h2v5H2V5h3zm4 0h2v3h3v2H9zM2 9h5v5H5v-3H2zm7 0h5v2h-3v3H9z"/>,
  reset: <path d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2h2v1h6v-1h1V5h-1V4H6v1H5v1h2v2H1V2h2v2h1V3h1z"/>,
  skip: <path d="M2 3h2v1h2v1h2v1h2v1h1v2h-1v1H8v1H6v1H4v1H2zm10 0h2v10h-2z"/>,
  play: <path d="M3 2h2v1h2v1h2v1h2v1h2v1h1v2h-1v1h-2v1H9v1H7v1H5v1H3z"/>,
  pause: <path d="M3 2h4v12H3zm6 0h4v12H9z"/>,
  close: <path d="M3 3h2v1h1v1h1v1h2V5h1V4h1V3h2v2h-1v1h-1v1h-1v2h1v1h1v1h1v2h-2v-1h-1v-1H9v-1H7v1H6v1H5v1H3v-2h1v-1h1V9h1V7H5V6H4V5H3z"/>,
};

export function PixelIcon({ name, size = 24 }: { name: keyof typeof icons; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges">
      {icons[name]}
    </svg>
  );
}
