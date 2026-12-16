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
    <filter id="haze">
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
      id="sky"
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
      id="sky"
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
      id="sky"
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
      id="sky"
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
    <Sky id="sky" stops={[[0, "#E9C6C3"], [0.6, "#F4DCD3"], [1, "#F7E4DA"]]} />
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
