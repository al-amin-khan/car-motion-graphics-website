/** Wind-tunnel illustration in the profile's 1200 × 420 coordinate system.
 * The nose is at (113, 250), the roof at (647, 97) and the ground at 355.
 * The continuous lines sit still relative to the body. Short dashes trace
 * those same paths as the wheels turn. */
export function Airflow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 420"
      className="absolute inset-0 h-full w-full overflow-visible"
      fill="none"
      data-airflow=""
    >
      <defs>
        <linearGradient id="aeon-wake">
          <stop stopColor="#e8dcc2" stopOpacity="0" />
          <stop offset="0.47" stopColor="#e8dcc2" />
          <stop offset="1" stopColor="#c8b48c" stopOpacity="0" />
        </linearGradient>
        <g id="aeon-streamlines">
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d={`M${-760 - ((i * 319) % 533)} ${235 - i * 35} H-90
                C160 ${235 - i * 35} 335 ${80 - i * 14} 635 ${80 - i * 14}
                S986 ${173 - i * 17} 1260 ${173 - i * 17} H1950`}
            />
          ))}
          <path d="M-1040 304H-90 Q58 304 99 345 Q129 370 212 370 H1950" />
          <path d="M-865 353H-90 C90 353 84 392 285 392H1950" />
        </g>
      </defs>

      <use href="#aeon-streamlines" stroke="#c8b48c" strokeOpacity=".24" />
      <use
        data-stream=""
        href="#aeon-streamlines"
        stroke="#e8dcc2"
        strokeOpacity=".8"
        strokeWidth="1.8"
        strokeDasharray="48 237 8 163 124 318"
      />
      <g data-wake="" stroke="url(#aeon-wake)">
        <path d="M1078 199h635" strokeWidth="3" />
        <path d="M1010 204h1090M1110 219h620M1150 225h930" />
        <path d="M1104 301h832M1126 318h650M1234 327h841" strokeWidth="1.5" />
        <path d="M-880 249H219" strokeWidth="2" />
      </g>
      <path
        data-road=""
        d="M-2300 355H1880"
        stroke="#c8b48c"
        strokeDasharray="3 65 112 36"
      />
    </svg>
  );
}
