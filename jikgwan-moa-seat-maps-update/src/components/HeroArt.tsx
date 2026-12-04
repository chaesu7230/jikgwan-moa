// 홈 상단 배경 그림. 저작권 걱정이 없도록 사진 대신 직접 그린 SVG 를 쓴다.
export type HeroVariant = "aerial" | "behind" | "grass";

const grass = { light: "#5fae45", dark: "#4c9a37" };
const dirt = { base: "#c8743f", dark: "#ad5f30" };

export default function HeroArt({ variant }: { variant: HeroVariant }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg className="h-full w-full" viewBox="0 0 1440 520" preserveAspectRatio="xMaxYMid slice">
        {variant === "aerial" && <Aerial />}
        {variant === "behind" && <Behind />}
        {variant === "grass" && <GrassLine />}
      </svg>
      {/* 흰 글자가 잘 읽히도록 왼쪽(모바일은 전체)을 어둡게 */}
      <div className="absolute inset-0 bg-green-950/45 sm:bg-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-green-950/85 via-green-950/45 to-transparent" />
    </div>
  );
}

// 잔디 깎은 체크 무늬
function Mowing({ size = 80 }) {
  return <>
    <rect width="1440" height="520" fill={grass.dark} />
    {Array.from({ length: 30 }, (_, i) => i % 2 === 0 && (
      <rect key={`a${i}`} x={i * size - 600} y="-400" width={size} height="1400" fill={grass.light} opacity="0.7" transform="rotate(45 720 260)" />
    ))}
    {Array.from({ length: 30 }, (_, i) => i % 2 === 0 && (
      <rect key={`b${i}`} x={i * size - 600} y="-400" width={size} height="1400" fill={grass.light} opacity="0.35" transform="rotate(-45 720 260)" />
    ))}
  </>;
}

function Base({ x, y }: { x: number; y: number }) {
  return <rect x={x - 9} y={y - 9} width="18" height="18" fill="#fff" transform={`rotate(45 ${x} ${y})`} />;
}

// 위에서 내려다본 내야 (참고 사진 1)
function Aerial() {
  const hx = 1100, hy = 470;
  return <>
    <Mowing />
    <g transform="translate(0 -70)">
    <circle cx={hx} cy="265" r="245" fill={dirt.base} />
    <polygon points={`${hx},445 1248,300 ${hx},155 952,300`} fill={grass.light} />
    <polygon points={`${hx},445 1248,300 ${hx},155 952,300`} fill={grass.dark} opacity="0.25" />
    <circle cx={hx} cy={hy} r="58" fill={dirt.base} />
    <circle cx={hx} cy="300" r="32" fill={dirt.base} />
    <rect x={hx - 10} y="297" width="20" height="5" fill="#fff" />
    {[[hx - 140, 540], [hx + 140, 540]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="34" fill={dirt.dark} opacity="0.8" />)}
    <path d={`M${hx} ${hy} L590 -40 M${hx} ${hy} L1610 -40`} stroke="#fff" strokeWidth="5" />
    <rect x={hx - 34} y={hy - 18} width="22" height="36" fill="none" stroke="#fff" strokeWidth="3" />
    <rect x={hx + 12} y={hy - 18} width="22" height="36" fill="none" stroke="#fff" strokeWidth="3" />
    <polygon points={`${hx - 8},${hy - 6} ${hx + 8},${hy - 6} ${hx + 8},${hy + 2} ${hx},${hy + 8} ${hx - 8},${hy + 2}`} fill="#fff" />
    <Base x={1270} y={300} /><Base x={hx} y={130} /><Base x={930} y={300} />
    </g>
  </>;
}

// 포수 뒤에서 본 경기장 (참고 사진 2)
function Behind() {
  const hx = 1080;
  return <>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f2a1c" /><stop offset="1" stopColor="#1f3d2a" /></linearGradient>
      <radialGradient id="lamp"><stop offset="0" stopColor="#fffbe6" stopOpacity="0.7" /><stop offset="1" stopColor="#fffbe6" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="1440" height="520" fill="url(#sky)" />
    {[760, 1400].map((x) => <g key={x}>
      <circle cx={x} cy="40" r="90" fill="url(#lamp)" />
      <rect x={x - 2} y="40" width="4" height="90" fill="#0b1f15" />
      <rect x={x - 22} y="28" width="44" height="18" rx="2" fill="#fffbe6" />
    </g>)}
    <rect x="0" y="118" width="1440" height="22" fill="#163626" />
    <path d="M0 140 L1440 140 L1440 520 L0 520 Z" fill={grass.dark} />
    {Array.from({ length: 16 }, (_, i) => (
      <path key={i} d={`M${hx} 560 L${-600 + i * 180} 140 L${-510 + i * 180} 140 Z`} fill={grass.light} opacity={i % 2 ? 0 : 0.6} />
    ))}
    <ellipse cx={hx} cy="300" rx="360" ry="110" fill={dirt.base} />
    <polygon points={`${hx},500 1280,330 ${hx},245 880,330`} fill={grass.light} />
    <ellipse cx={hx} cy="318" rx="44" ry="16" fill={dirt.base} />
    <ellipse cx={hx} cy="510" rx="120" ry="48" fill={dirt.base} />
    <path d={`M${hx} 505 L-80 140`} stroke="#fff" strokeWidth="4" opacity="0.3" />
    <path d={`M${hx} 505 L1700 140`} stroke="#fff" strokeWidth="4" />
    <rect x={hx - 40} y="492" width="26" height="22" fill="none" stroke="#fff" strokeWidth="3" />
    <rect x={hx + 14} y="492" width="26" height="22" fill="none" stroke="#fff" strokeWidth="3" />
    <Base x={1280} y={330} /><Base x={hx} y={246} /><Base x={880} y={330} />
  </>;
}

// 잔디 체크 무늬 위 파울라인과 1루 베이스 (가까이 본 모습)
function GrassLine() {
  return <>
    <Mowing size={110} />
    <path d="M1440 120 L1020 520 L1240 520 L1440 330 Z" fill={dirt.base} />
    <path d="M1500 60 L960 580" stroke="#fff" strokeWidth="10" />
    <rect x="1185" y="242" width="54" height="54" fill="#fff" transform="rotate(45 1212 269)" />
    <rect x="1185" y="242" width="54" height="54" fill="none" stroke="#e7e5e4" strokeWidth="4" transform="rotate(45 1212 269)" />
  </>;
}
