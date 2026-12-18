// Frame TV sanatı: anında indirilen 4K (3840x2160) tablolar. Tamamen kodla çizilir, fotoğraf ya da
// yapay zekâ kullanılmaz. Kanvas dokusu, fırça kenarlı katmanlar ve yağlı boya lekelenmesi SVG
// filtreleriyle yapılır. Her tablo bir kompozisyon: FrameArt-<set>-<ad>.
// Teslim dosyaları: npm run frame:export (scripts/frame-tv-art/export.mjs).
import React from "react";
import { AbsoluteFill, Composition, Folder } from "remotion";

export const FW = 3840;
export const FH = 2160;

const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Gürültüden sırt çizgisi (dağ/tepe silüeti), kapalı yol. */
const ridge = (
  base: number,
  amp: number,
  seed: number,
  rough = 1,
  w = FW,
  h = FH,
) => {
  const pts: string[] = [];
  for (let x = -20; x <= w + 20; x += 12) {
    const u = x / w;
    const y =
      base -
      amp *
        (0.5 * Math.sin(u * 2.7 + seed) +
          0.28 * Math.sin(u * 6.9 + seed * 2.3) * rough +
          0.14 * Math.sin(u * 15.7 + seed * 3.1) * rough +
          0.08 * Math.sin(u * 37 + seed * 5.7) * rough);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M-20,${h + 20} L${pts.join(" L")} L${w + 20},${h + 20} Z`;
};

/** Sırtın belirli x'teki yüksekliği (ağaçları sırta oturtmak için). */
const ridgeY = (x: number, base: number, amp: number, seed: number, rough = 1) => {
  const u = x / FW;
  return (
    base -
    amp *
      (0.5 * Math.sin(u * 2.7 + seed) +
        0.28 * Math.sin(u * 6.9 + seed * 2.3) * rough +
        0.14 * Math.sin(u * 15.7 + seed * 3.1) * rough +
        0.08 * Math.sin(u * 37 + seed * 5.7) * rough)
  );
};

/** Çam silüeti: x taban ortası, y taban, h boy. */
const pine = (x: number, y: number, h: number, seed: number) => {
  // Kendini kesmeyen kademeli çam: sol kenar aşağıdan yukarı, sağ kenar yukarıdan aşağı.
  const w = h * (0.38 + rnd(seed, 4) * 0.1);
  const tiers = 6 + Math.floor(rnd(seed, 8) * 3);
  const trunk = Math.max(2, w * 0.035);
  const base = y - h * 0.06;
  const th = (h * 0.94) / tiers;
  const tip = (i: number, side: number) => {
    const t = i / tiers;
    return (w / 2) * Math.pow(1 - t, 0.85) * (0.88 + rnd(seed + i * 3 + side, 7) * 0.24);
  };
  const L: string[] = [];
  for (let i = 0; i < tiers; i++) {
    const ty = base - th * i;
    const tw = tip(i, 0);
    if (i > 0) {
      // önceki çentikten bu dal ucuna hafif sarkık eğri
      L.push(`Q${x - tw * 0.7},${ty + th * 0.75} ${x - tw},${ty + th * 0.08}`);
    } else L.push(`L${x - tw},${ty + th * 0.08}`);
    L.push(`L${x - tw * 0.32},${ty - th * 0.62}`);
  }
  // Sağ kenar sol kenarın aynası: çentik → uç (düz), uçtan bir alt çentiğe sarkık eğri.
  const Rm: string[] = [];
  for (let i = tiers - 1; i >= 0; i--) {
    const ty = base - th * i;
    const tw = tip(i, 1);
    Rm.push(`L${x + tw * 0.32},${ty - th * 0.62}`);
    Rm.push(`L${x + tw},${ty + th * 0.08}`);
    if (i > 0) {
      const tw2 = tip(i - 1, 1);
      Rm.push(`Q${x + tw * 0.7},${ty - th * 0.25 + th} ${x + tw2 * 0.32},${ty + th * 0.38}`);
    }
  }
  return (
    `M${x - trunk},${y} L${x - trunk},${base} ` +
    L.join(" ") +
    ` L${x},${y - h} ` +
    Rm.join(" ") +
    ` L${x + trunk},${base} L${x + trunk},${y} Z`
  );
};

// ---------- Ortak boya katmanları ----------
/** Tüm tablolarda kullanılan SVG filtreleri. */
const Defs: React.FC<{ seed: number }> = ({ seed }) => (
  <defs>
    {/* Fırça kenarı: şekillerin kenarını hafifçe dalgalandırır. */}
    <filter id="brush" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.011"
        numOctaves={4}
        seed={seed}
      />
      <feDisplacementMap in="SourceGraphic" scale={34} />
    </filter>
    <filter id="brushFine" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.035"
        numOctaves={3}
        seed={seed + 3}
      />
      <feDisplacementMap in="SourceGraphic" scale={14} />
    </filter>
    {/* Çamlar için çok hafif kenar: ince dal uçları kopmasın. */}
    <filter id="brushTiny" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.05"
        numOctaves={2}
        seed={seed + 7}
      />
      <feDisplacementMap in="SourceGraphic" scale={5} />
    </filter>
    <filter id="soft">
      <feGaussianBlur stdDeviation={40} />
    </filter>
    <filter id="haze" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation={110} />
    </filter>
    {/* Yağlı boya lekelenmesi: büyük, yumuşak ton farkları. */}
    <filter id="mottle" x="0" y="0" width="100%" height="100%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.0018 0.003"
        numOctaves={4}
        seed={seed + 11}
      />
      <feColorMatrix
        type="matrix"
        values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 -1.6 1.25"
      />
    </filter>
    {/* Fırça izleri: yatay uzamış ince gürültü. */}
    <filter id="strokes" x="0" y="0" width="100%" height="100%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.0035 0.018"
        numOctaves={3}
        seed={seed + 23}
      />
      <feColorMatrix
        type="matrix"
        values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.2 -1.05"
      />
    </filter>
    {/* Kanvas dokusu: ince tane. */}
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.85"
        numOctaves={2}
        seed={seed + 5}
        stitchTiles="stitch"
      />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <pattern id="weave" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="3" fill="#000" opacity={0.05} />
      <rect width="3" height="6" fill="#fff" opacity={0.05} />
    </pattern>
    <radialGradient id="vignette" cx="50%" cy="50%" r="75%">
      <stop offset="0.6" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#3a2a1e" stopOpacity={0.2} />
    </radialGradient>
  </defs>
);

/** Boyanın üstüne: lekelenme, fırça izi, kanvas, vinyet. */
const Finish: React.FC<{ strength?: number }> = ({ strength = 1 }) => (
  <>
    <rect
      width={FW}
      height={FH}
      filter="url(#mottle)"
      style={{ mixBlendMode: "soft-light" }}
      opacity={0.55 * strength}
    />
    <rect
      width={FW}
      height={FH}
      filter="url(#strokes)"
      style={{ mixBlendMode: "soft-light" }}
      opacity={0.14 * strength}
    />
    <rect
      width={FW}
      height={FH}
      filter="url(#grain)"
      style={{ mixBlendMode: "overlay" }}
      opacity={0.16}
    />
    <rect width={FW} height={FH} fill="url(#vignette)" />
  </>
);

const Sky: React.FC<{ id: string; stops: [number, string][] }> = ({
  id,
  stops,
}) => (
  <>
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {stops.map(([o, c]) => (
        <stop key={o} offset={o} stopColor={c} />
      ))}
    </linearGradient>
    <rect width={FW} height={FH} fill={`url(#${id})`} />
  </>
);

/** Ufukta yumuşak güneş / ışık. */
const Glow: React.FC<{
  x: number;
  y: number;
  r: number;
  color: string;
  core?: string;
  opacity?: number;
}> = ({ x, y, r, color, core, opacity = 1 }) => (
  <g opacity={opacity}>
    <circle cx={x} cy={y} r={r * 3.2} fill={color} opacity={0.35} filter="url(#haze)" />
    {core && <circle cx={x} cy={y} r={r} fill={core} filter="url(#brushFine)" />}
  </g>
);

/** Sis bandı. */
const Fog: React.FC<{ y: number; h: number; color: string; opacity: number }> = ({
  y,
  h,
  color,
  opacity,
}) => (
  <rect
    x={-200}
    y={y}
    width={FW + 400}
    height={h}
    fill={color}
    opacity={opacity}
    filter="url(#haze)"
  />
);

// ---------- Kış seti ----------
const WinterDawn = () => (
  <>
    <Sky
      id="sky1"
      stops={[
        [0, "#A9B4C2"],
        [0.38, "#D9CFCB"],
        [0.6, "#EED9C9"],
        [0.75, "#F2E3D6"],
      ]}
    />
    <Glow x={1700} y={640} r={120} color="#F7D9BC" core="#FBEDE0" />
    {[
      [980, 260, 1.2, "#BBC1CC"],
      [1120, 240, 2.6, "#A4ADBB"],
      [1270, 200, 4.1, "#8C97A7"],
    ].map(([b, a, s, c], i) => (
      <path key={i} d={ridge(b as number, a as number, s as number, 1.3)} fill={c as string} filter="url(#brush)" />
    ))}
    <Fog y={1240} h={380} color="#F3E7DE" opacity={0.6} />
    <path d={ridge(1600, 90, 6.2, 0.6)} fill="#C9CDD3" filter="url(#brush)" />
    <g filter="url(#brushTiny)">
      {Array.from({ length: 38 }, (_, i) => {
        const x = 60 + i * 102 + rnd(i, 2) * 70;
        const y = ridgeY(x, 1600, 90, 6.2, 0.6) + 30;
        return <path key={i} d={pine(x, y, 120 + rnd(i, 3) * 160, i)} fill="#7D8895" />;
      })}
    </g>
    <path d={ridge(1760, 60, 8.4, 0.4)} fill="#EEEFF1" filter="url(#brush)" />
    <path d={ridge(1880, 40, 9.9, 0.5)} fill="#E1E4E9" filter="url(#brush)" />
    {[
      [420, 1820, 330],
      [600, 1850, 260],
      [3260, 1830, 380],
      [3430, 1860, 290],
      [3560, 1840, 220],
    ].map(([x, y, h], i) => (
      <path key={i} d={pine(x, y, h, i + 50)} fill="#3E4954" filter="url(#brushTiny)" />
    ))}
  </>
);

const WinterForest = () => (
  <>
    <Sky
      id="sky2"
      stops={[
        [0, "#C3CACF"],
        [0.5, "#DDE1E2"],
        [1, "#E9EAE8"],
      ]}
    />
    <Glow x={1300} y={700} r={90} color="#F4EEE4" core="#F7F3EC" opacity={0.8} />
    {[
      { base: 1150, n: 44, min: 240, max: 380, c: "#BCC3C8", fog: 0.55 },
      { base: 1330, n: 30, min: 340, max: 540, c: "#9CA6AD", fog: 0.5 },
      { base: 1560, n: 18, min: 520, max: 800, c: "#76838C", fog: 0.45 },
      { base: 1830, n: 9, min: 900, max: 1300, c: "#4A5660", fog: 0 },
    ].map((row, r) => (
      <g key={r}>
        <g filter="url(#brushTiny)">
          {Array.from({ length: row.n }, (_, i) => {
            const x = (i + 0.1 + rnd(i, r + 1) * 0.8) * (FW / row.n) - 40;
            const h = row.min + rnd(i, r + 9) * (row.max - row.min);
            return <path key={i} d={pine(x, row.base + rnd(i, r) * 40, h, i * 7 + r)} fill={row.c} />;
          })}
        </g>
        {row.fog > 0 && <Fog y={row.base - 120} h={300} color="#EEF0EF" opacity={row.fog} />}
      </g>
    ))}
    <path d={ridge(1820, 50, 2.2, 0.5)} fill="#EEF0F1" filter="url(#brush)" />
    <path d={ridge(1960, 35, 5.5, 0.5)} fill="#E2E6EA" filter="url(#brush)" />
  </>
);

const WinterLake = () => (
  <>
    <Sky
      id="sky3"
      stops={[
        [0, "#8E9DB0"],
        [0.32, "#C7C3C6"],
        [0.5, "#EBCDB5"],
        [0.56, "#F1D6BE"],
      ]}
    />
    <Glow x={1900} y={880} r={95} color="#F5C9A0" core="#FBE3C9" />
    <path d={ridge(1080, 150, 1.7, 1.1)} fill="#9AA3B2" filter="url(#brush)" />
    <path d={ridge(1160, 90, 3.9, 0.9)} fill="#6F7A8A" filter="url(#brush)" />
    {Array.from({ length: 70 }, (_, i) => {
      const x = i * 56 + rnd(i, 5) * 30;
      const y = ridgeY(x, 1160, 90, 3.9, 0.9) + 50;
      return <path key={i} d={pine(x, y, 90 + rnd(i, 6) * 80, i + 9)} fill="#5A6575" />;
    })}
    {/* Göl: yansıma ve donmuş yüzey. */}
    <rect x={-20} y={1180} width={FW + 40} height={FH} fill="#B9BFC9" />
    <g transform="translate(0 2380) scale(1 -1)" opacity={0.5} filter="url(#soft)">
      <path d={ridge(1080, 150, 1.7, 1.1)} fill="#9AA3B2" />
      <path d={ridge(1160, 90, 3.9, 0.9)} fill="#6F7A8A" />
    </g>
    <ellipse cx={1900} cy={1400} rx={260} ry={260} fill="#F2D2B4" opacity={0.35} filter="url(#haze)" />
    {Array.from({ length: 22 }, (_, i) => {
      const y = 1200 + i * 30;
      const w = (180 - i * 5) * (0.6 + rnd(i, 31) * 0.8);
      return (
        <rect
          key={i}
          x={1900 - w / 2 + (rnd(i, 32) - 0.5) * 60}
          y={y}
          width={w}
          height={7 + rnd(i, 33) * 6}
          rx={4}
          fill="#FAE3CB"
          opacity={0.75 - i * 0.028}
          filter="url(#brushFine)"
        />
      );
    })}
    {Array.from({ length: 26 }, (_, i) => (
      <rect
        key={i}
        x={rnd(i, 11) * FW}
        y={1230 + i * 22}
        width={300 + rnd(i, 12) * 900}
        height={4 + rnd(i, 13) * 6}
        fill="#EEF0F3"
        opacity={0.25 + rnd(i, 14) * 0.3}
        filter="url(#brushFine)"
      />
    ))}
    <path d={ridge(1880, 90, 7.7, 0.7)} fill="#ECEDF0" filter="url(#brush)" />
    <path d={ridge(1960, 60, 2.9, 0.6)} fill="#DCE0E6" filter="url(#brush)" />
    {Array.from({ length: 40 }, (_, i) => {
      const x = 200 + rnd(i, 21) * 900;
      const y = ridgeY(x, 1880, 90, 7.7, 0.7) + 20;
      const h = 80 + rnd(i, 22) * 160;
      const lean = (rnd(i, 23) - 0.5) * 40;
      return (
        <path
          key={i}
          d={`M${x},${y} Q${x + lean * 0.5},${y - h * 0.6} ${x + lean},${y - h}`}
          stroke="#7C6E62"
          strokeWidth={3 + rnd(i, 24) * 3}
          fill="none"
          opacity={0.8}
        />
      );
    })}
  </>
);

const Birch: React.FC<{ x: number; w: number; seed: number; tone: number }> = ({
  x,
  w,
  seed,
  tone,
}) => {
  const lean = (rnd(seed, 1) - 0.5) * 50;
  const top = w * 0.55;
  const bark = `hsl(30 10% ${88 - tone * 18}%)`;
  const mark = `hsl(25 12% ${22 + tone * 20}%)`;
  return (
    <g filter="url(#brushFine)">
      <path
        d={`M${x - w / 2},${FH + 20} Q${x - w / 2 + lean * 0.3},${FH * 0.5} ${x - top / 2 + lean},-20 L${x + top / 2 + lean},-20 Q${x + w / 2 + lean * 0.3},${FH * 0.5} ${x + w / 2},${FH + 20} Z`}
        fill={bark}
      />
      <path
        d={`M${x + w * 0.15},${FH + 20} Q${x + w * 0.15 + lean * 0.3},${FH * 0.5} ${x + top * 0.15 + lean},-20 L${x + top / 2 + lean},-20 Q${x + w / 2 + lean * 0.3},${FH * 0.5} ${x + w / 2},${FH + 20} Z`}
        fill="#2a2420"
        opacity={0.12}
      />
      {tone === 0 &&
        Array.from({ length: 4 }, (_, i) => {
          const y = 120 + i * 170 + rnd(seed + i, 41) * 80;
          const t = 1 - y / FH;
          const bx = x + lean * t;
          const dir = i % 2 ? 1 : -1;
          const len = 160 + rnd(seed + i, 42) * 220;
          return (
            <path
              key={`b${i}`}
              d={`M${bx},${y} Q${bx + dir * len * 0.5},${y - len * 0.15} ${bx + dir * len},${y - len * 0.55}`}
              stroke="#6E655C"
              strokeWidth={6 + rnd(seed + i, 43) * 6}
              fill="none"
              strokeLinecap="round"
            />
          );
        })}
      {Array.from({ length: 34 }, (_, i) => {
        const y = rnd(seed * 31 + i, 2) * FH;
        const t = 1 - y / FH;
        const ww = w + (top - w) * t;
        const mw = ww * (0.25 + rnd(seed + i, 3) * 0.6);
        const mx = x - ww / 2 + lean * t + rnd(seed + i, 4) * (ww - mw);
        return (
          <rect
            key={i}
            x={mx}
            y={y}
            width={mw}
            height={4 + rnd(seed + i, 5) * w * 0.12}
            rx={3}
            fill={mark}
            opacity={0.85}
          />
        );
      })}
    </g>
  );
};

const WinterBirch = () => (
  <>
    <Sky
      id="sky4"
      stops={[
        [0, "#D5D9DC"],
        [0.6, "#E7E6E1"],
        [1, "#EDEBE6"],
      ]}
    />
    <Glow x={2700} y={600} r={80} color="#F3E3C8" core="#F7EEDF" opacity={0.7} />
    <g opacity={0.35} filter="url(#soft)">
      {Array.from({ length: 30 }, (_, i) => (
        <rect key={i} x={i * 130 + rnd(i, 1) * 80} y={0} width={14 + rnd(i, 2) * 16} height={1700} fill="#A5A9AA" />
      ))}
    </g>
    <path d={ridge(1640, 40, 3.3, 0.5)} fill="#ECECEA" filter="url(#brush)" />
    <g opacity={0.7}>
      {[300, 760, 1350, 2050, 2600, 3300].map((x, i) => (
        <Birch key={i} x={x} w={40 + rnd(i, 7) * 20} seed={i + 40} tone={0.5} />
      ))}
    </g>
    <Fog y={1450} h={300} color="#F2F1EE" opacity={0.6} />
    <path d={ridge(1820, 40, 6.1, 0.5)} fill="#F1F1EF" filter="url(#brush)" />
    {[
      [540, 120],
      [980, 80],
      [1180, 95],
      [2880, 140],
      [3150, 90],
    ].map(([x, w], i) => (
      <Birch key={i} x={x} w={w} seed={i + 1} tone={0} />
    ))}
    <path d={ridge(2030, 50, 8.8, 0.5)} fill="#E4E6E8" filter="url(#brush)" />
  </>
);

// ---------- Nötr boho seti (soyut, yıl boyu) ----------
/** İç içe kemerler (gökkuşağı). cx, taban y, en dış yarıçap, kalınlık, renkler dıştan içe. */
const Arches: React.FC<{
  cx: number;
  y: number;
  r: number;
  band: number;
  colors: string[];
}> = ({ cx, y, r, band, colors }) => (
  <g filter="url(#brushFine)">
    {colors.map((c, i) => {
      const ro = r - i * band;
      const ri = ro - band;
      if (ri <= 0)
        return (
          <path key={i} d={`M${cx - ro},${y} A${ro},${ro} 0 0 1 ${cx + ro},${y} Z`} fill={c} />
        );
      return (
        <path
          key={i}
          d={`M${cx - ro},${y} A${ro},${ro} 0 0 1 ${cx + ro},${y} L${cx + ri},${y} A${ri},${ri} 0 0 0 ${cx - ri},${y} Z`}
          fill={c}
        />
      );
    })}
  </g>
);

const BohoArches = () => (
  <>
    <rect width={FW} height={FH} fill="#EFE6D8" />
    <circle cx={2480} cy={760} r={250} fill="#D9A27A" filter="url(#brushFine)" />
    <Arches
      cx={1560}
      y={1640}
      r={820}
      band={150}
      colors={["#B86B4B", "#E3C9AE", "#8E9B82", "#D8B79A", "#C47F5C", "#EFE6D8"]}
    />
    <rect x={-20} y={1640} width={FW + 40} height={600} fill="#E5D8C5" filter="url(#brushFine)" />
    <rect x={-20} y={1640} width={FW + 40} height={10} fill="#C9B59C" opacity={0.6} />
  </>
);

const BohoHills = () => (
  <>
    <rect width={FW} height={FH} fill="#F1E4D2" />
    <circle cx={1920} cy={900} r={330} fill="#E2A47E" filter="url(#brushFine)" />
    <path d={ridge(1300, 220, 1.1, 0.25)} fill="#D9B79A" filter="url(#brushFine)" />
    <path d={ridge(1520, 200, 3.4, 0.25)} fill="#C98B67" filter="url(#brushFine)" />
    <path d={ridge(1760, 160, 5.2, 0.25)} fill="#A9644A" filter="url(#brushFine)" />
    <path d={ridge(1980, 120, 0.4, 0.25)} fill="#7E4B3A" filter="url(#brushFine)" />
  </>
);

/** Yumuşak organik leke: n noktalı kapalı eğri. */
const blob = (cx: number, cy: number, r: number, seed: number, wob = 0.22) => {
  const n = 8;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + (rnd(seed + i, 3) - 0.5) * 2 * wob);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  });
  let d = "";
  for (let i = 0; i < n; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % n];
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    d += i === 0 ? `M${mx},${my} ` : "";
    const [x2, y2] = pts[(i + 2) % n];
    d += `Q${x1},${y1} ${(x1 + x2) / 2},${(y1 + y2) / 2} `;
  }
  return d + "Z";
};

const BohoShapes = () => (
  <>
    <rect width={FW} height={FH} fill="#EEE5D7" />
    <path d={blob(1300, 1000, 560, 3)} fill="#A3AE97" filter="url(#brushFine)" />
    <path d={blob(2350, 1180, 480, 9, 0.18)} fill="#D7A585" filter="url(#brushFine)" />
    <circle cx={1880} cy={640} r={210} fill="#B5674A" filter="url(#brushFine)" />
    <path d={blob(2900, 650, 260, 17)} fill="#E6D3BC" filter="url(#brushFine)" />
    <path
      d="M700,1650 C1200,1350 1700,1900 2300,1600 S3200,1400 3300,1700"
      stroke="#2F2A26"
      strokeWidth={14}
      fill="none"
      strokeLinecap="round"
      filter="url(#brushFine)"
    />
    {Array.from({ length: 22 }, (_, i) => (
      <circle
        key={i}
        cx={2700 + (i % 6) * 70}
        cy={1500 + Math.floor(i / 6) * 70}
        r={13}
        fill="#2F2A26"
        opacity={0.85}
      />
    ))}
  </>
);

const BohoLine = () => (
  <>
    <rect width={FW} height={FH} fill="#F2EBE0" />
    <rect x={1560} y={560} width={720} height={1100} rx={360} fill="#D6B49A" filter="url(#brushFine)" />
    <circle cx={2280} cy={760} r={170} fill="#9C5C42" filter="url(#brushFine)" />
    <path
      d="M1380,1660 L1380,900 A540,540 0 0 1 2460,900 L2460,1660"
      stroke="#2F2A26"
      strokeWidth={12}
      fill="none"
      filter="url(#brushFine)"
    />
    <rect x={1100} y={1660} width={1640} height={12} fill="#2F2A26" filter="url(#brushFine)" />
  </>
);

// ---------- Sevgililer Günü seti (soyut, romantik) ----------
const heart = (cx: number, cy: number, s: number) =>
  `M${cx},${cy + s * 0.9} C${cx - s * 1.4},${cy - s * 0.1} ${cx - s * 0.9},${cy - s * 1.1} ${cx},${cy - s * 0.45} C${cx + s * 0.9},${cy - s * 1.1} ${cx + s * 1.4},${cy - s * 0.1} ${cx},${cy + s * 0.9} Z`;

const LoveArches = () => (
  <>
    <rect width={FW} height={FH} fill="#F4E6E1" />
    <path d={heart(2520, 740, 230)} fill="#C2505E" filter="url(#brushFine)" />
    <Arches
      cx={1500}
      y={1650}
      r={820}
      band={150}
      colors={["#D9848C", "#F0CFC9", "#B8454F", "#E9B4AE", "#8F2F3A", "#F4E6E1"]}
    />
    <rect x={-20} y={1650} width={FW + 40} height={600} fill="#EBD6CF" filter="url(#brushFine)" />
  </>
);

const LoveHills = () => (
  <>
    <Sky id="sky5" stops={[[0, "#E9C6C3"], [0.6, "#F4DCD3"], [1, "#F7E4DA"]]} />
    <path d={heart(1920, 930, 300)} fill="#D9727C" filter="url(#brushFine)" />
    <path d={ridge(1320, 200, 1.9, 0.25)} fill="#E9B7B1" filter="url(#brushFine)" />
    <path d={ridge(1540, 180, 4.6, 0.25)} fill="#D48D8C" filter="url(#brushFine)" />
    <path d={ridge(1780, 150, 0.7, 0.25)} fill="#B4606A" filter="url(#brushFine)" />
    <path d={ridge(2000, 110, 3.1, 0.25)} fill="#7F3743" filter="url(#brushFine)" />
  </>
);

const LoveBlooms = () => {
  // Kalp başlı soyut çiçekler, vazoda.
  const stems: [number, number, number, string][] = [
    [1720, 720, 120, "#C2505E"],
    [1920, 560, 150, "#E39AA0"],
    [2130, 760, 115, "#9E3442"],
    [1830, 900, 95, "#E8B9B3"],
    [2030, 880, 100, "#D46F7A"],
  ];
  return (
    <>
      <rect width={FW} height={FH} fill="#F3E8E2" />
      <rect x={0} y={1700} width={FW} height={600} fill="#E6D2C8" filter="url(#brushFine)" />
      <g filter="url(#brushFine)" transform="translate(1920 1700) scale(1.3) translate(-1920 -1640)">
        {stems.map(([x, y, s], i) => (
          <path
            key={`s${i}`}
            d={`M1920,1330 Q${(1920 + x) / 2},${(1330 + y) / 2 + 120} ${x},${y + s * 0.6}`}
            stroke="#6F7F62"
            strokeWidth={12}
            fill="none"
          />
        ))}
        {stems.map(([x, y, s, c], i) => (
          <path key={`h${i}`} d={heart(x, y, s)} fill={c} />
        ))}
        <path d="M1700,1300 Q1920,1240 2140,1300 L2080,1640 Q1920,1690 1760,1640 Z" fill="#C9A68E" />
        <path d="M1700,1300 Q1920,1240 2140,1300" stroke="#A9846C" strokeWidth={10} fill="none" />
      </g>
    </>
  );
};

const LoveScatter = () => {
  const cols = 9;
  const rows = 5;
  const tones = ["#C2505E", "#E39AA0", "#9E3442", "#E8B9B3", "#D46F7A"];
  return (
    <>
      <rect width={FW} height={FH} fill="#F5EAE4" />
      <g filter="url(#brushFine)">
        {Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const x = 300 + c * 405 + (r % 2 ? 200 : 0) + (rnd(i, 1) - 0.5) * 60;
          const y = 290 + r * 400 + (rnd(i, 2) - 0.5) * 60;
          const sz = 70 + rnd(i, 3) * 40;
          return (
            <g key={i} transform={`rotate(${(rnd(i, 4) - 0.5) * 30} ${x} ${y})`}>
              <path d={heart(x, y, sz)} fill={tones[i % tones.length]} />
            </g>
          );
        })}
      </g>
    </>
  );
};

// ---------- İlkbahar çiçekleri seti (pastel, Şubat–Mayıs) ----------
/** Lale başı: cx,cy çanağın ortası, s boy. */
const tulip = (cx: number, cy: number, s: number) =>
  `M${cx - s},${cy - s * 0.55} L${cx - s * 0.6},${cy - s * 1.2} L${cx - s * 0.22},${cy - s * 0.72} L${cx},${cy - s * 1.32} L${cx + s * 0.22},${cy - s * 0.72} L${cx + s * 0.6},${cy - s * 1.2} L${cx + s},${cy - s * 0.55} Q${cx + s * 0.98},${cy + s * 0.35} ${cx},${cy + s * 0.4} Q${cx - s * 0.98},${cy + s * 0.35} ${cx - s},${cy - s * 0.55} Z`;

/** Beş yapraklı çiçek. */
const Flower: React.FC<{ x: number; y: number; r: number; c: string; mid: string; rot?: number }> = ({
  x,
  y,
  r,
  c,
  mid,
  rot = 0,
}) => (
  <g transform={`rotate(${rot} ${x} ${y})`}>
    {Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * Math.PI * 2;
      return (
        <ellipse
          key={i}
          cx={x + Math.cos(a) * r * 0.55}
          cy={y + Math.sin(a) * r * 0.55}
          rx={r * 0.5}
          ry={r * 0.42}
          transform={`rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * r * 0.55} ${y + Math.sin(a) * r * 0.55})`}
          fill={c}
        />
      );
    })}
    <circle cx={x} cy={y} r={r * 0.24} fill={mid} />
  </g>
);

/** Yaprak: (x,y) sapta, a açı (derece), l boy. */
const leaf = (x: number, y: number, a: number, l: number, w = 0.32) => {
  const r = (a * Math.PI) / 180;
  const ex = x + Math.cos(r) * l;
  const ey = y + Math.sin(r) * l;
  const nx = -Math.sin(r) * l * w;
  const ny = Math.cos(r) * l * w;
  const mx = (x + ex) / 2;
  const my = (y + ey) / 2;
  return `M${x},${y} Q${mx + nx},${my + ny} ${ex},${ey} Q${mx - nx},${my - ny} ${x},${y} Z`;
};

const SpringTulips = () => {
  const rows = [
    { y: 1330, n: 34, s: 26, c: ["#E9A9A6", "#F2C9B8", "#E7B8C9"] },
    { y: 1480, n: 26, s: 40, c: ["#E28E8C", "#F4D29A", "#D99BB6"] },
    { y: 1680, n: 18, s: 66, c: ["#D9767A", "#F1C46F", "#C98AAB"] },
    { y: 1960, n: 11, s: 110, c: ["#CC5F68", "#EDB84F", "#B97399"] },
  ];
  return (
    <>
      <Sky id="sky6" stops={[[0, "#DCE3E6"], [0.5, "#EEEAE2"], [1, "#F4ECE2"]]} />
      <Glow x={2700} y={560} r={150} color="#FBE9D2" core="#FDF4E8" opacity={0.9} />
      <path d={ridge(1180, 120, 2.4, 0.4)} fill="#C9D3C8" filter="url(#brush)" />
      <path d={ridge(1290, 70, 5.1, 0.4)} fill="#B4C2AE" filter="url(#brush)" />
      <rect x={-20} y={1290} width={FW + 40} height={FH} fill="#A9BA9E" filter="url(#brushFine)" />
      {rows.map((row, r) => (
        <g key={r} filter="url(#brushFine)">
          {Array.from({ length: row.n }, (_, i) => {
            const x = (i + 0.5) * (FW / row.n) + (rnd(i, r + 2) - 0.5) * (FW / row.n) * 0.5;
            const y = row.y + (rnd(i, r + 4) - 0.5) * row.s * 0.8;
            const col = row.c[Math.floor(rnd(i, r + 6) * 3)];
            return (
              <g key={i}>
                <path
                  d={`M${x},${y + row.s * 0.3} L${x + (rnd(i, r) - 0.5) * row.s * 0.3},${y + row.s * 4}`}
                  stroke="#7D9670"
                  strokeWidth={Math.max(3, row.s * 0.12)}
                />
                <path d={leaf(x, y + row.s * 3.2, -60 - rnd(i, 9) * 40, row.s * 2.2, 0.22)} fill="#8AA47C" />
                <path d={tulip(x, y, row.s)} fill={col} />
              </g>
            );
          })}
        </g>
      ))}
    </>
  );
};

const SpringMeadow = () => {
  const cols = ["#F4F0E8", "#F2C9B8", "#E7B8C9", "#F4D29A", "#C9B8DC"];
  return (
    <>
      <Sky id="sky7" stops={[[0, "#D6E0E4"], [0.55, "#EFEBE3"], [1, "#F3EDE4"]]} />
      <Glow x={1100} y={700} r={170} color="#FBEAD4" core="#FDF5EA" />
      <path d={ridge(1150, 160, 1.3, 0.35)} fill="#CBD5C6" filter="url(#brush)" />
      <Fog y={1050} h={260} color="#F3EFE8" opacity={0.5} />
      <path d={ridge(1350, 120, 4.4, 0.35)} fill="#AEBFA5" filter="url(#brush)" />
      <path d={ridge(1560, 90, 2.2, 0.3)} fill="#97AD8C" filter="url(#brush)" />
      <path d={ridge(1780, 70, 6.6, 0.3)} fill="#86A07B" filter="url(#brush)" />
      <g filter="url(#brushFine)">
        {Array.from({ length: 170 }, (_, i) => {
          const d = rnd(i, 41);
          const y = 1420 + d * 760;
          const x = rnd(i, 42) * FW;
          const r = 10 + d * d * 70;
          return (
            <Flower
              key={i}
              x={x}
              y={y}
              r={r}
              c={cols[i % cols.length]}
              mid="#E7B54E"
              rot={rnd(i, 43) * 72}
            />
          );
        })}
      </g>
    </>
  );
};

const SpringVase = () => {
  const heads: [number, number, number, string][] = [
    [1700, 760, 120, "#F2C9B8"],
    [1930, 600, 140, "#E7B8C9"],
    [2160, 780, 110, "#F4D29A"],
    [1820, 960, 95, "#F4F0E8"],
    [2050, 930, 100, "#C9B8DC"],
    [1560, 980, 80, "#E9A9A6"],
    [2300, 990, 82, "#F2C9B8"],
  ];
  return (
    <>
      <rect width={FW} height={FH} fill="#F1EBE2" />
      <rect x={2500} y={420} width={760} height={980} rx={380} fill="#E6DCCF" filter="url(#brushFine)" />
      <rect x={0} y={1700} width={FW} height={600} fill="#E2D6C7" filter="url(#brushFine)" />
      <g filter="url(#brushFine)" transform="translate(1920 1700) scale(1.25) translate(-1920 -1640)">
        {heads.map(([x, y, s], i) => (
          <g key={`s${i}`}>
            <path
              d={`M1920,1330 Q${(1920 + x) / 2},${(1330 + y) / 2 + 140} ${x},${y + s * 0.4}`}
              stroke="#7F9473"
              strokeWidth={11}
              fill="none"
            />
            <path d={leaf((1920 + x) / 2, (1330 + y) / 2 + 120, x < 1920 ? 200 : -20, 150)} fill="#93A986" />
          </g>
        ))}
        {heads.map(([x, y, s, c], i) => (
          <Flower key={`h${i}`} x={x} y={y} r={s} c={c} mid="#D9A441" rot={i * 17} />
        ))}
        <path d="M1760,1300 Q1920,1270 2080,1300 Q2150,1500 2060,1645 Q1920,1690 1780,1645 Q1690,1500 1760,1300 Z" fill="#9FB1BC" />
        <path d="M1760,1300 Q1920,1270 2080,1300" stroke="#82959F" strokeWidth={10} fill="none" />
      </g>
    </>
  );
};

const SpringBlossom = () => {
  const branch =
    "M-40,380 C500,460 900,700 1300,760 C1700,820 2050,980 2500,1080 C2850,1160 3150,1300 3450,1500";
  const twigs = [
    "M700,560 C820,420 900,330 1050,260",
    "M1250,760 C1350,900 1400,1050 1380,1200",
    "M1900,900 C2000,760 2150,680 2300,640",
    "M2600,1100 C2650,1250 2620,1400 2550,1520",
  ];
  const pts: [number, number][] = [
    [300, 430], [520, 480], [760, 520], [900, 360], [1030, 280], [1180, 740], [1330, 920],
    [1390, 1120], [1550, 790], [1760, 860], [2000, 800], [2200, 660], [2320, 980], [2500, 1080],
    [2640, 1300], [2580, 1480], [2800, 1180], [3050, 1290], [3300, 1420],
  ];
  return (
    <>
      <Sky id="sky8" stops={[[0, "#E8EEF0"], [0.6, "#F3EEE8"], [1, "#F6EFE8"]]} />
      <Glow x={2900} y={520} r={140} color="#FBE7DA" core="#FDF3EC" opacity={0.8} />
      <g filter="url(#brushFine)">
        <path d={branch} stroke="#5E4A43" strokeWidth={34} fill="none" strokeLinecap="round" />
        {twigs.map((d, i) => (
          <path key={i} d={d} stroke="#6E5A52" strokeWidth={14} fill="none" strokeLinecap="round" />
        ))}
        {pts.flatMap(([x, y], i) =>
          Array.from({ length: 4 }, (_, k) => (
            <Flower
              key={`${i}-${k}`}
              x={x + (rnd(i * 4 + k, 51) - 0.5) * 160}
              y={y + (rnd(i * 4 + k, 52) - 0.5) * 130}
              r={44 + rnd(i * 4 + k, 53) * 34}
              c={["#F4C9CF", "#F8DDE0", "#EBAFB8"][(i + k) % 3]}
              mid="#C9576A"
              rot={rnd(i * 4 + k, 54) * 72}
            />
          )),
        )}
        {Array.from({ length: 24 }, (_, i) => (
          <ellipse
            key={`p${i}`}
            cx={400 + rnd(i, 61) * 3200}
            cy={1250 + rnd(i, 62) * 800}
            rx={18}
            ry={11}
            transform={`rotate(${rnd(i, 63) * 180} ${400 + rnd(i, 61) * 3200} ${1250 + rnd(i, 62) * 800})`}
            fill="#F1BFC6"
            opacity={0.8}
          />
        ))}
      </g>
    </>
  );
};

// ---------- Sahil seti (sakin, yıl boyu) ----------
const SeaLines: React.FC<{ y0: number; y1: number; n: number; color: string; seed: number }> = ({
  y0,
  y1,
  n,
  color,
  seed,
}) => (
  <g filter="url(#brushFine)">
    {Array.from({ length: n }, (_, i) => {
      const t = i / n;
      return (
        <rect
          key={i}
          x={rnd(i, seed) * FW - 300}
          y={y0 + t * t * (y1 - y0)}
          width={300 + rnd(i, seed + 1) * 1100 * (0.4 + t)}
          height={3 + t * 10}
          rx={4}
          fill={color}
          opacity={0.25 + rnd(i, seed + 2) * 0.35}
        />
      );
    })}
  </g>
);

const CoastalSunrise = () => (
  <>
    <Sky id="sky9" stops={[[0, "#B9CAD6"], [0.38, "#E3DCD3"], [0.52, "#F2DCC6"]]} />
    <Glow x={2300} y={1000} r={120} color="#F6D3B2" core="#FBE8D4" />
    <path d={ridge(1060, 120, 0.6, 0.6, FW * 0.45)} fill="#AEB9C1" filter="url(#brush)" />
    <rect x={-20} y={1080} width={FW + 40} height={FH} fill="#9FB4C2" />
    <rect x={-20} y={1080} width={FW + 40} height={500} fill="#BFCBD2" opacity={0.6} filter="url(#haze)" />
    <ellipse cx={2300} cy={1300} rx={230} ry={300} fill="#F4D7BC" opacity={0.35} filter="url(#haze)" />
    {Array.from({ length: 20 }, (_, i) => {
      const w = (200 - i * 6) * (0.6 + rnd(i, 71) * 0.8);
      return (
        <rect
          key={i}
          x={2300 - w / 2 + (rnd(i, 72) - 0.5) * 70}
          y={1100 + i * 32}
          width={w}
          height={7 + rnd(i, 73) * 6}
          rx={4}
          fill="#FBE6CF"
          opacity={0.8 - i * 0.03}
          filter="url(#brushFine)"
        />
      );
    })}
    <SeaLines y0={1100} y1={1900} n={46} color="#E8EEF1" seed={74} />
    <path d={ridge(1950, 70, 3.3, 0.3)} fill="#E4D6C2" filter="url(#brush)" />
    <path d={ridge(2060, 40, 6.1, 0.3)} fill="#D8C7B0" filter="url(#brush)" />
  </>
);

const CoastalDunes = () => (
  <>
    <Sky id="sky10" stops={[[0, "#C6D4DD"], [0.5, "#E8E5DE"], [1, "#F1EADF"]]} />
    <rect x={-20} y={1000} width={FW + 40} height={170} fill="#9DB3C0" filter="url(#brushFine)" />
    <SeaLines y0={1010} y1={1150} n={18} color="#EEF2F4" seed={81} />
    <path d={ridge(1220, 160, 2.1, 0.25)} fill="#E7D9C3" filter="url(#brush)" />
    <path d={ridge(1460, 190, 4.7, 0.25)} fill="#DCC8AC" filter="url(#brush)" />
    <path d={ridge(1760, 170, 1.0, 0.25)} fill="#CFB797" filter="url(#brush)" />
    <path d={ridge(2020, 90, 3.6, 0.25)} fill="#C2A884" filter="url(#brush)" />
    {[
      [500, 1520, 70],
      [2900, 1300, 50],
      [3300, 1820, 90],
      [1200, 1900, 80],
    ].map(([cx, base, n], k) => (
      <g key={k} filter="url(#brushTiny)">
        {Array.from({ length: n }, (_, i) => {
          const x = cx + (rnd(i + k * 100, 91) - 0.5) * 520;
          const y = ridgeY(x, base, 30, 2, 0.3) + 10;
          const h = 70 + rnd(i + k * 100, 92) * 200;
          const lean = (rnd(i + k * 100, 93) - 0.35) * 120;
          return (
            <path
              key={i}
              d={`M${x},${y} Q${x + lean * 0.3},${y - h * 0.6} ${x + lean},${y - h}`}
              stroke={["#9C8F6A", "#B3A27A", "#857A58"][i % 3]}
              strokeWidth={3 + rnd(i + k * 100, 94) * 3}
              fill="none"
            />
          );
        })}
      </g>
    ))}
  </>
);

const CoastalSail = () => (
  <>
    <Sky id="sky11" stops={[[0, "#D4DFE5"], [0.6, "#EEEBE4"], [1, "#F3EEE6"]]} />
    <Glow x={1250} y={760} r={130} color="#F8E6D2" core="#FBF1E6" />
    <rect x={-20} y={1240} width={FW + 40} height={FH} fill="#A8BCC8" />
    <rect x={-20} y={1240} width={FW + 40} height={260} fill="#C6D3DA" opacity={0.7} filter="url(#haze)" />
    <SeaLines y0={1260} y1={2100} n={52} color="#EAF0F3" seed={101} />
    <g filter="url(#brushFine)">
      <path d="M2280,1190 L2280,700 L2560,1150 Z" fill="#F6F2EA" />
      <path d="M2250,1190 L2250,780 L2050,1150 Z" fill="#EFE7DA" />
      <rect x={2262} y={690} width={10} height={520} fill="#5E6A72" />
      <path d="M1990,1200 L2600,1200 L2520,1270 L2070,1270 Z" fill="#5E6A72" />
    </g>
    <g opacity={0.35} filter="url(#soft)">
      <path d="M2280,1300 L2280,1700 L2520,1340 Z" fill="#F6F2EA" />
      <path d="M2070,1280 L2520,1280 L2480,1320 L2110,1320 Z" fill="#5E6A72" />
    </g>
  </>
);

const CoastalWaves = () => {
  const rowsC = ["#DCE4E8", "#B7C8D2", "#8FA9B8", "#E8DCC9", "#6F8DA0", "#D3C2A8", "#506F84"];
  const r = 260;
  return (
    <>
      <rect width={FW} height={FH} fill="#F1ECE4" />
      <g filter="url(#brushFine)">
        {rowsC.map((c, k) => {
          const y = 520 + k * 240;
          const off = k % 2 ? r : 0;
          return (
            <g key={k}>
              {Array.from({ length: 9 }, (_, i) => {
                const cx = -r + off + i * r * 2;
                return (
                  <path
                    key={i}
                    d={`M${cx - r},${y} A${r},${r} 0 0 1 ${cx + r},${y} L${cx + r},${y + 260} L${cx - r},${y + 260} Z`}
                    fill={c}
                  />
                );
              })}
            </g>
          );
        })}
      </g>
      <rect x={-20} y={2160 - 120} width={FW + 40} height={140} fill="#506F84" filter="url(#brushFine)" />
    </>
  );
};

// ---------- Moody (koyu) set: siyah TV çerçevesiyle bütünleşir ----------
const Stars: React.FC<{ n: number; seed: number; maxY: number }> = ({ n, seed, maxY }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <circle
        key={i}
        cx={rnd(i, seed) * FW}
        cy={rnd(i, seed + 1) * maxY}
        r={1.5 + rnd(i, seed + 2) * 3}
        fill="#F1E6CF"
        opacity={0.3 + rnd(i, seed + 3) * 0.6}
      />
    ))}
  </g>
);

const MoodyMoon = () => (
  <>
    <Sky id="sky12" stops={[[0, "#141C27"], [0.5, "#233042"], [0.62, "#34405A"]]} />
    <Stars n={160} seed={111} maxY={900} />
    <Glow x={2500} y={520} r={110} color="#D9CFB4" core="#EFE6CD" />
    <path d={ridge(1100, 220, 2.6, 1.2)} fill="#2C3748" filter="url(#brush)" />
    <path d={ridge(1180, 130, 5.3, 1)} fill="#1F2835" filter="url(#brush)" />
    {Array.from({ length: 60 }, (_, i) => {
      const x = i * 66 + rnd(i, 115) * 40;
      const y = ridgeY(x, 1180, 130, 5.3, 1) + 60;
      return <path key={i} d={pine(x, y, 100 + rnd(i, 116) * 110, i + 200)} fill="#18202B" filter="url(#brushTiny)" />;
    })}
    <rect x={-20} y={1200} width={FW + 40} height={FH} fill="#1C2532" />
    <g transform="translate(0 2400) scale(1 -1)" opacity={0.45} filter="url(#soft)">
      <path d={ridge(1100, 220, 2.6, 1.2)} fill="#2C3748" />
    </g>
    {Array.from({ length: 24 }, (_, i) => {
      const w = (170 - i * 5) * (0.6 + rnd(i, 117) * 0.8);
      return (
        <rect
          key={i}
          x={2500 - w / 2 + (rnd(i, 118) - 0.5) * 60}
          y={1230 + i * 34}
          width={w}
          height={6 + rnd(i, 119) * 6}
          rx={3}
          fill="#E9DFC4"
          opacity={0.7 - i * 0.026}
          filter="url(#brushFine)"
        />
      );
    })}
    <path d={ridge(1960, 80, 1.9, 0.6)} fill="#121821" filter="url(#brush)" />
  </>
);

const MoodyPeaks = () => (
  <>
    <Sky id="sky13" stops={[[0, "#1B2420"], [0.55, "#33413A"], [0.8, "#4E5B4F"]]} />
    <Stars n={90} seed={121} maxY={700} />
    {[
      [880, 300, 1.4, "#56645A", 1.3],
      [1100, 260, 3.2, "#45524A", 1.2],
      [1330, 220, 5.8, "#36423B", 1.1],
      [1580, 180, 2.0, "#29332D", 1],
      [1860, 140, 4.4, "#1C2420", 0.8],
    ].map(([b, a, s, c, ro], i) => (
      <g key={i}>
        <path d={ridge(b as number, a as number, s as number, ro as number)} fill={c as string} filter="url(#brush)" />
        {i < 4 && <Fog y={(b as number) - 60} h={260} color="#7D877C" opacity={0.28} />}
      </g>
    ))}
  </>
);

const MoodyLeaves = () => {
  const L: [number, number, number, number, string][] = [
    [600, 2200, -70, 1500, "#3E5446"],
    [1200, 2250, -95, 1700, "#55705C"],
    [1900, 2200, -60, 1400, "#6B7F5F"],
    [2500, 2250, -110, 1650, "#465E4D"],
    [3200, 2200, -80, 1450, "#7E7A55"],
    [900, 2250, -40, 1100, "#2F4236"],
    [2900, 2250, -140, 1200, "#344A3C"],
  ];
  return (
    <>
      <rect width={FW} height={FH} fill="#1E2A24" />
      <g filter="url(#brushFine)">
        {L.map(([x, y, a, l, c], i) => {
          const r = (a * Math.PI) / 180;
          const ex = x + Math.cos(r) * l;
          const ey = y + Math.sin(r) * l;
          return (
            <g key={i}>
              <path d={leaf(x, y, a, l, 0.2)} fill={c} />
              <path d={`M${x},${y} L${ex},${ey}`} stroke="#1E2A24" strokeWidth={8} opacity={0.5} />
            </g>
          );
        })}
      </g>
      <circle cx={3050} cy={520} r={150} fill="#C2A15E" filter="url(#brushFine)" opacity={0.9} />
    </>
  );
};

const MoodyForest = () => (
  <>
    <Sky id="sky14" stops={[[0, "#2A332F"], [0.5, "#4A554E"], [1, "#5E685F"]]} />
    <Glow x={2400} y={760} r={80} color="#B8B39A" core="#D8D2B6" opacity={0.7} />
    {[
      { base: 1150, n: 40, min: 260, max: 400, c: "#46524A", fog: 0.45 },
      { base: 1360, n: 28, min: 380, max: 600, c: "#36413A", fog: 0.4 },
      { base: 1600, n: 16, min: 560, max: 860, c: "#26302A", fog: 0.35 },
      { base: 1880, n: 9, min: 950, max: 1350, c: "#161D19", fog: 0 },
    ].map((row, r) => (
      <g key={r}>
        <g filter="url(#brushTiny)">
          {Array.from({ length: row.n }, (_, i) => {
            const x = (i + 0.1 + rnd(i, r + 31) * 0.8) * (FW / row.n) - 40;
            const h = row.min + rnd(i, r + 39) * (row.max - row.min);
            return <path key={i} d={pine(x, row.base + rnd(i, r + 30) * 40, h, i * 11 + r + 300)} fill={row.c} />;
          })}
        </g>
        {row.fog > 0 && <Fog y={row.base - 120} h={300} color="#7C867D" opacity={row.fog} />}
      </g>
    ))}
    <path d={ridge(1900, 50, 2.7, 0.5)} fill="#1A211D" filter="url(#brush)" />
  </>
);

// ---------- Tablolar ----------
export const ARTWORKS = {
  "winter-dawn": { set: "winter", title: "Winter Dawn", Art: WinterDawn, seed: 3 },
  "winter-forest": { set: "winter", title: "Misty Pines", Art: WinterForest, seed: 7 },
  "winter-lake": { set: "winter", title: "Frozen Lake", Art: WinterLake, seed: 13 },
  "winter-birch": { set: "winter", title: "Birch Grove", Art: WinterBirch, seed: 19 },
  "boho-arches": { set: "boho", title: "Terracotta Rainbow", Art: BohoArches, seed: 23 },
  "boho-hills": { set: "boho", title: "Desert Sun", Art: BohoHills, seed: 29 },
  "boho-shapes": { set: "boho", title: "Organic Shapes", Art: BohoShapes, seed: 31 },
  "boho-line": { set: "boho", title: "Arch & Sun", Art: BohoLine, seed: 37 },
  "love-arches": { set: "love", title: "Rainbow of Love", Art: LoveArches, seed: 41 },
  "love-hills": { set: "love", title: "Heart Sunset", Art: LoveHills, seed: 43 },
  "love-blooms": { set: "love", title: "Heart Blooms", Art: LoveBlooms, seed: 47 },
  "love-scatter": { set: "love", title: "Little Hearts", Art: LoveScatter, seed: 53 },
  "spring-tulips": { set: "spring", title: "Tulip Field", Art: SpringTulips, seed: 59 },
  "spring-meadow": { set: "spring", title: "Wildflower Meadow", Art: SpringMeadow, seed: 61 },
  "spring-vase": { set: "spring", title: "Spring Bouquet", Art: SpringVase, seed: 67 },
  "spring-blossom": { set: "spring", title: "Cherry Blossom", Art: SpringBlossom, seed: 71 },
  "coastal-sunrise": { set: "coastal", title: "Calm Sea", Art: CoastalSunrise, seed: 73 },
  "coastal-dunes": { set: "coastal", title: "Sand Dunes", Art: CoastalDunes, seed: 79 },
  "coastal-sail": { set: "coastal", title: "Little Sailboat", Art: CoastalSail, seed: 83 },
  "coastal-waves": { set: "coastal", title: "Ocean Waves", Art: CoastalWaves, seed: 89 },
  "moody-moon": { set: "moody", title: "Moonlit Lake", Art: MoodyMoon, seed: 97 },
  "moody-peaks": { set: "moody", title: "Night Mountains", Art: MoodyPeaks, seed: 101 },
  "moody-leaves": { set: "moody", title: "Dark Botanical", Art: MoodyLeaves, seed: 103 },
  "moody-forest": { set: "moody", title: "Dark Forest", Art: MoodyForest, seed: 107 },
} as const;
export type ArtId = keyof typeof ARTWORKS;

export const Painting: React.FC<{ id: ArtId }> = ({ id }) => {
  const { Art, seed } = ARTWORKS[id];
  return (
    <AbsoluteFill style={{ background: "#EDE7DD" }}>
      <svg width={FW} height={FH} viewBox={`0 0 ${FW} ${FH}`}>
        <Defs seed={seed} />
        <Art />
        <Finish />
      </svg>
    </AbsoluteFill>
  );
};

export const FrameArtComposition = () => (
  <Folder name="FrameArt">
    {(Object.keys(ARTWORKS) as ArtId[]).map((id) => (
      <Composition
        key={id}
        id={`FrameArt-${id}`}
        component={() => <Painting id={id} />}
        durationInFrames={1}
        fps={30}
        width={FW}
        height={FH}
      />
    ))}
  </Folder>
);
