// 홈 상단 배경: 하늘에서 내려다본 야구장 일러스트. 사진 대신 직접 그린 SVG 라 저작권 걱정이 없다.
const c = {
  paper: "#eef6e6",
  grass: "#5fb14a", grassDark: "#4fa03c", line: "#2e6b24",
  dirt: "#d9844a", dirtDark: "#b9673a", dirtLight: "#e9a06a",
};

export default function HeroArt() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg className="h-full w-full" viewBox="0 0 1440 520" preserveAspectRatio="xMaxYMid slice">
        <defs>
          {/* 크레파스 질감: 종이 결(고운 알갱이) × 비스듬한 칠 자국(굵은 띠)으로 빈틈을 내서 바탕 종이가 비쳐 보이게 한다 */}
          <filter id="crayon" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3" result="warp" />
            <feDisplacementMap in="SourceGraphic" in2="warp" scale="6" xChannelSelector="R" yChannelSelector="G" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="11" result="grain" />
            <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.045" numOctaves="3" seed="5" result="bands" />
            <feComposite in="grain" in2="bands" operator="arithmetic" k1="0" k2="1.4" k3="0.8" k4="-0.6" result="mix" />
            <feComponentTransfer in="mix" result="mask">
              <feFuncA type="linear" slope="9" intercept="-3.2" />
            </feComponentTransfer>
            <feComposite in="rough" in2="mask" operator="in" />
          </filter>
        </defs>
        <rect width="1440" height="520" fill={c.paper} />
        {/* 칠 자국이 비스듬하도록 필터를 기울이고, 그림은 반대로 돌려 제자리에 둔다 */}
        <g transform="rotate(-18 720 260)" filter="url(#crayon)"><g transform="rotate(18 720 260)"><Field /></g></g>
      </svg>
      {/* 흰 글자가 잘 읽히도록 왼쪽(모바일은 전체)을 어둡게 */}
      <div className="absolute inset-0 bg-green-950/45 sm:bg-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-green-950/85 via-green-950/40 to-transparent" />
    </div>
  );
}

const hx = 1100, hy = 400; // 홈플레이트
const first = [1260, 240], second = [hx, 80], third = [940, 240], mound = [hx, 240];

function Base({ x, y }: { x: number; y: number }) {
  return <rect x={x - 10} y={y - 10} width="20" height="20" rx="2" fill="#fff" stroke={c.line} strokeWidth="2.5" transform={`rotate(45 ${x} ${y})`} />;
}

function Field() {
  // 잔디를 깎은 굵은 줄무늬(일러스트처럼 두 가지 색만)
  const stripes = Array.from({ length: 22 }, (_, i) => i % 2 === 0 && (
    <rect key={i} x={i * 90 - 500} y="-400" width="90" height="1400" fill={c.grassDark} transform="rotate(35 720 260)" />
  ));
  return <>
    <rect width="1440" height="520" fill={c.grass} />
    {stripes}
    {/* 외야 흙길(워닝 트랙) */}
    <path d={`M${hx} ${hy} L520 -180 A820 820 0 0 1 1680 -180 Z`} fill="none" stroke={c.dirt} strokeWidth="26" opacity="0.9" />
    {/* 내야 흙 */}
    <circle cx={hx} cy="215" r="225" fill={c.dirt} stroke={c.line} strokeWidth="4" />
    <circle cx={hx} cy="215" r="210" fill="none" stroke={c.dirtLight} strokeWidth="6" opacity="0.6" />
    {/* 내야 잔디 */}
    <polygon points={`${hx},375 1232,240 ${hx},108 968,240`} fill={c.grass} stroke={c.line} strokeWidth="4" strokeLinejoin="round" />
    <polygon points={`${hx},350 1205,240 ${hx},133 995,240`} fill={c.grassDark} opacity="0.35" />
    {/* 마운드 */}
    <circle cx={mound[0]} cy={mound[1]} r="30" fill={c.dirt} stroke={c.line} strokeWidth="3" />
    <circle cx={mound[0] - 6} cy={mound[1] - 6} r="14" fill={c.dirtLight} opacity="0.7" />
    <rect x={hx - 10} y={mound[1] - 2} width="20" height="5" rx="1" fill="#fff" />
    {/* 홈플레이트 주변 흙 */}
    <circle cx={hx} cy={hy} r="52" fill={c.dirt} stroke={c.line} strokeWidth="3" />
    {/* 파울라인 */}
    <path d={`M${hx} ${hy} L520 -180 M${hx} ${hy} L1680 -180`} stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    <rect x={hx - 34} y={hy - 16} width="22" height="32" rx="2" fill="none" stroke="#fff" strokeWidth="3" />
    <rect x={hx + 12} y={hy - 16} width="22" height="32" rx="2" fill="none" stroke="#fff" strokeWidth="3" />
    <polygon points={`${hx - 9},${hy - 7} ${hx + 9},${hy - 7} ${hx + 9},${hy + 2} ${hx},${hy + 9} ${hx - 9},${hy + 2}`} fill="#fff" stroke={c.line} strokeWidth="2" />
    <Base x={first[0]} y={first[1]} /><Base x={second[0]} y={second[1]} /><Base x={third[0]} y={third[1]} />
  </>;
}
