// Premium ("Old Money") bebek videosu: keten masa üstünde fildişi zarf, mumdan mühür, açılan kapak,
// içinden yükselen kabartma kart. Dikey 1080x1920, 18 sn.
//   mode "reveal":       III · II · I sayımı, mühür kırılır, kart çıkar: "It's a" + altın varak el yazısıyla
//                        "Girl"/"Boy"; zemin gül kurusu ya da toz mavisine döner, altın varak ve yapraklar süzülür.
//   mode "announcement": başlık, mühür kırılır, kartta ultrason fotoğrafı (yoksa defne çelengi ve baş harf),
//                        bebeğin adı el yazısıyla yazılır, tarih ve ebeveynler.
// Müzikteki vuruşlar aşağıdaki kare zamanlarıyla aynıdır (scripts/baby-announcement-video/music-luxe.mjs).
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Folder,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { z } from "zod";
import { fitOneLine, useFontsReady } from "../lib/fitText";
import { LUXE, luxeFontsLoaded, SCRIPT } from "../theme";

export const FPS = 30;
export const DURATION = 18 * FPS;
export const W = 1080;
export const H = 1920;
export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// Zaman çizelgesi (kare).
export const TIMES = {
  reveal: {
    count: [120, 150, 180],
    crack: 210,
    open: [214, 244],
    rise: [240, 300],
    drop: [296, 346],
    write: [344, 384],
    details: 392,
  },
  announcement: {
    count: [] as number[],
    crack: 100,
    open: [104, 134],
    rise: [130, 190],
    drop: [186, 236],
    write: [236, 276],
    details: 0,
  },
} as const;

export type LuxeTheme = {
  bg: string;
  bg2: string;
  ink: string;
  soft: string;
  seal: readonly string[];
  liner: string;
  sprig: string;
  dark: boolean;
};

export const THEMES = {
  ivory: {
    bg: "#E6DCCD",
    bg2: "#CFC1AD",
    ink: "#3A2E26",
    soft: "#7A6A5C",
    seal: ["#A63D4B", "#701C28", "#4A0F18"],
    liner: "#7A2632",
    sprig: "#8F9A8B",
    dark: false,
  },
  sage: {
    bg: "#D6DBCD",
    bg2: "#B9C2AE",
    ink: "#2F3A2C",
    soft: "#5E6B58",
    seal: ["#62805A", "#364C31", "#1F301C"],
    liner: "#3E5239",
    sprig: "#7C8A76",
    dark: false,
  },
  blush: {
    bg: "#EBDCD5",
    bg2: "#D5BDB4",
    ink: "#4A2F2E",
    soft: "#8A6A66",
    seal: ["#B5666F", "#7E3A44", "#56232D"],
    liner: "#9C5560",
    sprig: "#A09C8C",
    dark: false,
  },
  midnight: {
    bg: "#2C3344",
    bg2: "#141821",
    ink: "#F1E9DC",
    soft: "#BDB5A8",
    seal: ["#D8B878", "#A3824A", "#6E5429"],
    liner: "#1D2332",
    sprig: "#5D6970",
    dark: true,
  },
} as const;
const GENDER = {
  girl: {
    word: "Girl",
    wash: "#E7C3C1",
    foil: ["#9E5562", "#D99AA3", "#F4D3D2", "#B46B76", "#E8B7B9", "#9E5562"],
    petal: "#D9A3A8",
  },
  boy: {
    word: "Boy",
    wash: "#C3D3E2",
    foil: ["#4C6A8A", "#93B3D2", "#DCE8F3", "#5E7FA0", "#A9C4DD", "#4C6A8A"],
    petal: "#9DB6CF",
  },
} as const;
export const GOLD = [
  "#7A5A28",
  "#C9A867",
  "#EFDCA8",
  "#A27E3F",
  "#D8BD82",
  "#7A5A28",
];
export const PAPER = "#F5EFE4";
export const CARD = "#FBF8F1";

export const luxeSchema = z.object({
  mode: z.enum(["announcement", "reveal"]),
  gender: z.enum(["girl", "boy"]),
  babyName: z.string(),
  parents: z.string(),
  dueDate: z.string(),
  headline: z.string(),
  photo: z.string(),
  sibling: z.string(),
  theme: z.enum(["ivory", "sage", "blush", "midnight"]),
  music: z.boolean(),
  musicVolume: z.number().min(0).max(1),
});
export type LuxeProps = z.infer<typeof luxeSchema>;

export const defaultLuxeReveal: LuxeProps = {
  mode: "reveal",
  gender: "girl",
  babyName: "Baby Miller",
  parents: "Emma & Jake",
  dueDate: "May 2027",
  headline: "Something little is on the way",
  photo: "",
  sibling: "",
  theme: "ivory",
  music: true,
  musicVolume: 0.75,
};
export const defaultLuxeAnnouncement: LuxeProps = {
  ...defaultLuxeReveal,
  mode: "announcement",
  theme: "sage",
};

// ---------- Yardımcılar ----------
export const rand = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const io = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
export const ease = (
  f: number,
  a: number,
  b: number,
  fn: (t: number) => number = (t) => 1 - (1 - t) ** 3,
) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: fn });
export const grad = (c: readonly string[], deg = 100) =>
  `linear-gradient(${deg}deg, ${c.map((x, i) => `${x} ${Math.round((i / (c.length - 1)) * 100)}%`).join(", ")})`;

export const initials = (parents: string) =>
  parents
    .split(/\s*(?:&|\+|,|\band\b|\bve\b|\bund\b|\by\b|\bet\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join(" & ");
const babyInitial = (name: string) => {
  const words = name.trim().split(/\s+/);
  return (words[words.length - 1]?.[0] ?? "B").toUpperCase();
};

/** Altın (ya da renkli) varak yazı: üzerinde yavaşça gezen parıltı. */
export const Foil: React.FC<{
  colors?: readonly string[];
  children: React.ReactNode;
  shine?: number; // bu karede üstünden beyaz bir ışık geçer
  style?: React.CSSProperties;
}> = ({ colors = GOLD, children, shine, style }) => {
  const f = useCurrentFrame();
  const sp = shine === undefined ? 1 : 1 - ease(f, shine, shine + 30, io);
  return (
    <span
      style={{
        display: "inline-block",
        padding: "0.25em 0.35em",
        margin: "-0.25em -0.35em",
        backgroundImage: `linear-gradient(105deg, transparent 0%, transparent 44%, rgba(255,255,255,0.95) 50%, transparent 56%, transparent 100%), ${grad(colors)}`,
        backgroundSize: "300% 100%, 260% 100%",
        backgroundPosition: `${sp * 100}% 50%, ${(f * 0.6) % 200}% 50%`,
        textShadow: "none",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        filter:
          "drop-shadow(0 1px 0 rgba(255,255,255,0.5)) drop-shadow(0 2px 3px rgba(60,40,20,0.18))",
        ...style,
      }}
    >
      {children}
    </span>
  );
};

/** Varak yazının üstünde sırayla parlayan küçük dört köşeli yıldızlar. */
export const Glints: React.FC<{
  at: number;
  spots: [number, number, number][];
}> = ({ at, spots }) => {
  const f = useCurrentFrame();
  return (
    <>
      {spots.map(([x, y, size], i) => {
        const t = f - at - i * 9;
        if (t < 0) return null;
        const k =
          Math.max(0, Math.sin((t / 34) * Math.PI)) * (t < 34 ? 1 : 0.0);
        const loop =
          t >= 34
            ? Math.max(0, Math.sin(((t - 34) / 70) * Math.PI * 2 + i)) ** 6
            : 0;
        const o = Math.max(k, loop * 0.8);
        return (
          <svg
            key={i}
            width={size}
            height={size}
            viewBox="-10 -10 20 20"
            style={{
              position: "absolute",
              left: x - size / 2,
              top: y - size / 2,
              opacity: o,
              transform: `scale(${0.4 + 0.6 * o}) rotate(${t * 1.5}deg)`,
              filter: "drop-shadow(0 0 6px rgba(255,240,200,0.9))",
            }}
          >
            <path
              d="M0 -10 C1 -2 2 -1 10 0 C2 1 1 2 0 10 C-1 2 -2 1 -10 0 C-2 -1 -1 -2 0 -10Z"
              fill="#FFFBEF"
            />
          </svg>
        );
      })}
    </>
  );
};

/** Soldan sağa yumuşak kenarlı "yazılma" maskesi. */
export const WriteOn: React.FC<{ p: number; children: React.ReactNode }> = ({
  p,
  children,
}) => {
  // Kenar payı: el yazısının kuyrukları kutunun dışına taşar, maske onları kesmesin.
  const m = `linear-gradient(90deg, #000 ${p * 125 - 25}%, transparent ${p * 125}%)`;
  const mask = p >= 1 ? {} : { WebkitMaskImage: m, maskImage: m };
  return (
    <div style={{ padding: "0 90px", margin: "0 -90px", ...mask }}>
      {children}
    </div>
  );
};

export const SmallCaps: React.FC<{
  size: number;
  color: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ size, color, children, style }) => (
  <div
    style={{
      fontFamily: LUXE,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: "0.34em",
      paddingLeft: "0.34em",
      textTransform: "uppercase",
      color,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Divider: React.FC<{
  width?: number;
  style?: React.CSSProperties;
}> = ({ width = 300, style }) => (
  <svg width={width} height={20} viewBox={`0 0 ${width} 20`} style={style}>
    <defs>
      <linearGradient id="gline" x1="0" x2="1">
        <stop offset="0" stopColor="#B38D4B" stopOpacity="0" />
        <stop offset="0.5" stopColor="#B38D4B" />
        <stop offset="1" stopColor="#B38D4B" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect x="0" y="9.4" width={width} height="1.2" fill="url(#gline)" />
    <path d={`M${width / 2} 3 l7 7 -7 7 -7 -7z`} fill="#C9A866" />
  </svg>
);

// ---------- Arka plan ----------
const Sprig: React.FC<{
  x: number;
  y: number;
  rot: number;
  scale: number;
  color: string;
  phase: number;
}> = ({ x, y, rot, scale, color, phase }) => {
  const f = useCurrentFrame();
  const P = [
    [0, 0],
    [40, -140],
    [10, -290],
    [90, -440],
  ];
  const at = (t: number) => {
    const u = 1 - t;
    const c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [0, 1].map((k) => c.reduce((a, w, i) => a + w * P[i][k], 0)) as [
      number,
      number,
    ];
  };
  const leaves = Array.from({ length: 11 }, (_, i) => {
    const t = 0.12 + i * 0.08;
    const [lx, ly] = at(t);
    const [nx, ny] = at(t + 0.01);
    const ang = (Math.atan2(ny - ly, nx - lx) * 180) / Math.PI;
    const side = i % 2 ? 1 : -1;
    const r = 30 - i * 1.4;
    return { lx, ly, ang: ang + side * 62, r, side };
  });
  return (
    <svg
      style={{
        position: "absolute",
        left: x,
        top: y,
        overflow: "visible",
        transform: `rotate(${rot + Math.sin(f / 70 + phase) * 1.2}deg) scale(${scale})`,
        transformOrigin: "0 0",
        filter: "drop-shadow(6px 10px 8px rgba(40,30,20,0.18))",
      }}
      width={1}
      height={1}
    >
      <path
        d={`M${P[0]} C${P[1]} ${P[2]} ${P[3]}`}
        stroke={color}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      {leaves.map((l, i) => (
        <g key={i} transform={`translate(${l.lx} ${l.ly}) rotate(${l.ang})`}>
          <ellipse
            cx={l.r * 1.05}
            cy="0"
            rx={l.r * 1.05}
            ry={l.r * 0.86}
            fill={color}
            opacity={0.92 - (i % 3) * 0.06}
          />
          <path
            d={`M0 0 L${l.r * 1.7} 0`}
            stroke="#FFFFFF"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />
        </g>
      ))}
    </svg>
  );
};

export const Table: React.FC<{ t: LuxeTheme }> = ({ t }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(110% 75% at 50% 45%, ${t.bg} 0%, ${t.bg2} 100%)`,
    }}
  >
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <filter id={`linenH${t.dark ? "d" : "l"}`}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.012 0.75"
          numOctaves="2"
          seed="4"
        />
        <feColorMatrix
          values={`0 0 0 0 ${t.dark ? 1 : 0.25}  0 0 0 0 ${t.dark ? 1 : 0.2}  0 0 0 0 ${t.dark ? 1 : 0.15}  0 0 0 0.09 0`}
        />
      </filter>
      <filter id={`linenV${t.dark ? "d" : "l"}`}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.75 0.012"
          numOctaves="2"
          seed="9"
        />
        <feColorMatrix
          values={`0 0 0 0 ${t.dark ? 1 : 0.25}  0 0 0 0 ${t.dark ? 1 : 0.2}  0 0 0 0 ${t.dark ? 1 : 0.15}  0 0 0 0.07 0`}
        />
      </filter>
      <rect width={W} height={H} filter={`url(#linenH${t.dark ? "d" : "l"})`} />
      <rect width={W} height={H} filter={`url(#linenV${t.dark ? "d" : "l"})`} />
    </svg>
    <Sprig x={-40} y={420} rot={38} scale={1.05} color={t.sprig} phase={0} />
    <Sprig
      x={1130}
      y={1640}
      rot={-142}
      scale={1.15}
      color={t.sprig}
      phase={2}
    />
    <AbsoluteFill
      style={{
        boxShadow: `inset 0 0 260px ${t.dark ? "rgba(0,0,0,0.55)" : "rgba(60,40,25,0.22)"}`,
      }}
    />
  </AbsoluteFill>
);

/** Pencereden vuran sıcak ışık ve üstünden kayan yaprak gölgeleri. */
const LEAF_SHADOWS = Array.from({ length: 26 }, (_, i) => ({
  x: 620 + rand(i, 61) * 560,
  y: -60 + rand(i, 62) * 900,
  r: 40 + rand(i, 63) * 60,
  a: rand(i, 64) * 180,
}));
export const Light: React.FC<{ dark: boolean }> = ({ dark }) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 55) * 18;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Pencere camlarından düşen iki ışık bandı */}
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: -520 + i * 330 + f * 0.12,
            top: -400,
            width: 260,
            height: 3000,
            background: dark ? "#FFF1D6" : "#FFF7E6",
            opacity: dark ? 0.06 : 0.22,
            filter: "blur(46px)",
            transform: "rotate(-28deg)",
            mixBlendMode: "screen",
          }}
        />
      ))}
      <svg
        width={W}
        height={H}
        style={{
          position: "absolute",
          inset: 0,
          filter: "blur(16px)",
          opacity: dark ? 0.24 : 0.12,
          mixBlendMode: "multiply",
          transform: `translate(${sway}px, ${sway * 0.4}px)`,
        }}
      >
        {LEAF_SHADOWS.map((l, i) => (
          <ellipse
            key={i}
            cx={l.x}
            cy={l.y}
            rx={l.r}
            ry={l.r * 0.42}
            transform={`rotate(${l.a + Math.sin(f / 40 + i) * 4} ${l.x} ${l.y})`}
            fill="#2A2118"
          />
        ))}
        <path
          d="M1180 -40 C 1000 200, 900 420, 760 760"
          stroke="#2A2118"
          strokeWidth="14"
          fill="none"
        />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Zarf ----------
export const EW = 880;
export const EH = 620;
export const ENV_X = (W - EW) / 2;
export const ENV_Y = 780;
const V = EH * 0.52; // cep ağzının en alt noktası
const TIP = EH * 0.57; // kapak ucu

const sealPath = (r: number) => {
  const pts = Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2;
    // Damlalar: balmumunun üç yerde taşmış hali
    const drip = [0.7, 2.35, 4.3].reduce(
      (acc, c, j) =>
        acc + [0.13, 0.09, 0.11][j] * Math.exp(-(((a - c) / 0.2) ** 2)),
      0,
    );
    const k =
      1 +
      0.03 * Math.sin(a * 7 + 1) +
      0.02 * Math.sin(a * 13) +
      (rand(i, 21) - 0.5) * 0.018 +
      drip;
    return [Math.cos(a) * r * k, Math.sin(a) * r * k];
  });
  return `M${pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L")}Z`;
};
const SEAL_R = 84;
const SEAL = sealPath(SEAL_R);
const CRACK = "M-4 -140 L-6 -95 L8 -48 L-10 -12 L12 22 L-4 58 L6 95 L4 140";

const Seal: React.FC<{
  colors: readonly string[];
  mono: string;
  crack: number;
}> = ({ colors, mono, crack }) => {
  const f = useCurrentFrame();
  const k = Math.max(0, f - crack);
  const split = crack >= 0 && f >= crack;
  const halves = [-1, 1].map((s) => {
    const dx = split ? s * (k * 2.2 + 4) : 0;
    const dy = split ? k * k * 0.22 : 0;
    const r = split ? s * k * 1.6 : 0;
    return { s, dx, dy, r, o: split ? 1 - ease(f, crack + 10, crack + 26) : 1 };
  });
  const body = (
    <g>
      <path d={SEAL} fill={`url(#sealg${colors[0].slice(1)})`} />
      {/* Kenarda kalın, yuvarlak balmumu sırtı */}
      <path
        d={SEAL}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.1"
        strokeWidth="3"
        transform="scale(0.94)"
      />
      {/* Baskı izi: ortası hafif çökük (ışık ters yönden) */}
      <circle r={SEAL_R * 0.72} fill={`url(#sealIn${colors[0].slice(1)})`} />
      <circle
        r={SEAL_R * 0.7}
        fill="none"
        stroke={colors[2]}
        strokeOpacity="0.55"
        strokeWidth="3"
      />
      {Array.from({ length: 30 }, (_, i) => {
        const a = (i / 30) * Math.PI * 2;
        const r = SEAL_R * 0.6;
        return (
          <g key={i}>
            <circle
              cx={Math.cos(a) * r}
              cy={Math.sin(a) * r}
              r="2.6"
              fill={colors[2]}
              fillOpacity="0.7"
            />
            <circle
              cx={Math.cos(a) * r - 0.8}
              cy={Math.sin(a) * r - 0.8}
              r="1"
              fill="#FFFFFF"
              fillOpacity="0.22"
            />
          </g>
        );
      })}
      <path
        d={`M${-SEAL_R * 0.78} ${-SEAL_R * 0.2} A ${SEAL_R * 0.82} ${SEAL_R * 0.82} 0 0 1 ${-SEAL_R * 0.15} ${-SEAL_R * 0.8}`}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle
        r={SEAL_R * 0.7 + 2}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.12"
        strokeWidth="1.5"
      />
      <text
        y="2"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily={LUXE}
        fontStyle="italic"
        fontWeight={600}
        fontSize={mono.length > 2 ? 40 : 62}
        fill={colors[2]}
        fillOpacity="0.85"
      >
        {mono}
      </text>
      <text
        y="0.5"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily={LUXE}
        fontStyle="italic"
        fontWeight={600}
        fontSize={mono.length > 2 ? 40 : 62}
        fill="#FFFFFF"
        fillOpacity="0.16"
      >
        {mono}
      </text>
      <ellipse
        cx={-SEAL_R * 0.35}
        cy={-SEAL_R * 0.45}
        rx={SEAL_R * 0.32}
        ry={SEAL_R * 0.14}
        fill="#FFFFFF"
        opacity="0.16"
        transform="rotate(-30)"
      />
    </g>
  );
  return (
    <svg
      width={1}
      height={1}
      style={{
        position: "absolute",
        left: ENV_X + EW / 2,
        top: 0,
        overflow: "visible",
        filter: "drop-shadow(0 6px 6px rgba(40,10,10,0.35))",
      }}
    >
      <defs>
        <radialGradient
          id={`sealg${colors[0].slice(1)}`}
          cx="0.4"
          cy="0.35"
          r="0.75"
        >
          <stop offset="0" stopColor={colors[0]} />
          <stop offset="0.65" stopColor={colors[1]} />
          <stop offset="1" stopColor={colors[2]} />
        </radialGradient>
        <radialGradient
          id={`sealIn${colors[0].slice(1)}`}
          cx="0.62"
          cy="0.66"
          r="0.8"
        >
          <stop offset="0" stopColor={colors[0]} stopOpacity="0.9" />
          <stop offset="0.7" stopColor={colors[1]} stopOpacity="0.6" />
          <stop offset="1" stopColor={colors[2]} stopOpacity="0.8" />
        </radialGradient>
        <clipPath id="sealL">
          <path
            d={`M-200 -200 L-6 -200 ${CRACK.replace("M", "L")} L6 200 L-200 200Z`}
          />
        </clipPath>
        <clipPath id="sealR">
          <path
            d={`M200 -200 L-6 -200 ${CRACK.replace("M", "L")} L6 200 L200 200Z`}
          />
        </clipPath>
      </defs>
      {halves.map((h) => (
        <g
          key={h.s}
          clipPath={`url(#${h.s < 0 ? "sealL" : "sealR"})`}
          transform={`translate(${h.dx} ${h.dy}) rotate(${h.r})`}
          opacity={h.o}
        >
          {body}
        </g>
      ))}
    </svg>
  );
};

// ---------- Yaprak ve altın varak ----------
const FLAKES = Array.from({ length: 46 }, (_, i) => ({
  x: rand(i, 31) * W,
  delay: rand(i, 32) * 120,
  speed: 2.2 + rand(i, 33) * 2.6,
  size: 10 + rand(i, 34) * 18,
  spin: (rand(i, 35) - 0.5) * 6,
  petal: i % 3 === 0,
  shape: Array.from({ length: 5 }, (_, k) => 30 + rand(i * 7 + k, 36) * 40),
}));
/** onlyPetals: altın varak kırıntıları olmadan, yalnızca yapraklar (anma videosu). */
export const Drift: React.FC<{
  start: number;
  petal: string;
  onlyPetals?: boolean;
}> = ({ start, petal, onlyPetals = false }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {FLAKES.map((p, i) => {
        const t = f - p.delay * 0.6;
        if (t < 0 || (onlyPetals && !p.petal)) return null;
        const y = -60 + t * p.speed;
        if (y > H + 60) return null;
        const x = p.x + Math.sin(t / 26 + i) * 50;
        const flip = Math.cos(t / 14 + i);
        return p.petal ? (
          <svg
            key={i}
            width={p.size * 1.6}
            height={p.size * 1.6}
            viewBox="-10 -10 20 20"
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: `rotate(${t * p.spin}deg) scaleX(${flip})`,
              opacity: 0.85,
            }}
          >
            <path d="M0 -9 C7 -6 7 5 0 9 C-7 5 -7 -6 0 -9Z" fill={petal} />
            <path
              d="M0 -7 L0 7"
              stroke="#FFFFFF"
              strokeOpacity="0.3"
              strokeWidth="0.6"
            />
          </svg>
        ) : (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: p.size,
              height: p.size * 0.8,
              background: grad(GOLD, 120),
              clipPath: `polygon(${p.shape[0]}% 0%, 100% ${p.shape[1]}%, ${p.shape[2]}% 100%, 0% ${p.shape[3]}%, ${p.shape[4] / 3}% ${p.shape[4] / 3}%)`,
              transform: `rotate(${t * p.spin}deg) scaleY(${flip})`,
              opacity: 0.9,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Kart içerikleri ----------
export const CW = 780;
export const CH = 1080;
export const CARD_X = (W - CW) / 2;
export const CARD_FINAL_Y = (H - CH) / 2 - 20;

// El yapımı kâğıt kenarı: çevre boyunca küçük düzensizlikler.
export const deckle = (w: number, h: number, amp: number, seed: number) => {
  const pts: string[] = [];
  const side = (n: number, fn: (u: number) => [number, number]) => {
    for (let i = 0; i < n; i++) {
      const [x, y] = fn(i / n);
      pts.push(`${x.toFixed(1)}px ${y.toFixed(1)}px`);
    }
  };
  const j = (i: number) => (rand(i, seed) - 0.5) * 2 * amp;
  let c = 0;
  side(60, (u) => [u * w, Math.abs(j(c++))]);
  side(80, (u) => [w - Math.abs(j(c++)), u * h]);
  side(60, (u) => [w - u * w, h - Math.abs(j(c++))]);
  side(80, (u) => [Math.abs(j(c++)), h - u * h]);
  return `polygon(${pts.join(", ")})`;
};
const CARD_EDGE = deckle(780, 1080, 2.4, 41);

/** Kâğıt lifi dokusu: verilen şeklin içine (SourceGraphic) uygulanır. */
export const PaperTexture: React.FC<{ w: number; h: number; d?: string }> = ({
  w,
  h,
  d,
}) => (
  <svg
    width={w}
    height={h}
    style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
  >
    {d ? (
      <path d={d} fill="#000" filter="url(#paperTex)" />
    ) : (
      <rect width={w} height={h} fill="#000" filter="url(#paperTex)" />
    )}
  </svg>
);

export const CardShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <div
    style={{
      position: "relative",
      width: CW,
      height: CH,
      filter:
        "drop-shadow(0 30px 40px rgba(50,35,20,0.22)) drop-shadow(0 5px 8px rgba(50,35,20,0.12))",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(120% 90% at 30% 20%, #FFFDF8 0%, ${CARD} 55%, #F3EDE1 100%)`,
        clipPath: CARD_EDGE,
        overflow: "hidden",
      }}
    >
      <PaperTexture w={CW} h={CH} />
      <div
        style={{
          position: "absolute",
          inset: 26,
          border: "1.5px solid #C9A866",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 34,
          border: "0.8px solid #C9A86699",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: "84px 70px 0",
          // Kabartma baskı: yazı kâğıda hafifçe gömülü
          textShadow:
            "0 1.2px 0 rgba(255,255,255,0.95), 0 -0.6px 0 rgba(70,50,30,0.18)",
        }}
      >
        {children}
      </div>
    </div>
  </div>
);

export const Monogram: React.FC<{ text: string; color: string }> = ({
  text,
  color,
}) => (
  <div
    style={{
      width: 96,
      height: 96,
      borderRadius: "50%",
      border: "1.5px solid #C9A866",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: LUXE,
      fontStyle: "italic",
      fontWeight: 500,
      fontSize: text.length > 2 ? 30 : 44,
      color,
    }}
  >
    {text}
  </div>
);

const RevealCard: React.FC<{
  p: LuxeProps;
  t: LuxeTheme;
  write: number;
  details: number;
}> = ({ p, t, write, details }) => {
  const f = useCurrentFrame();
  const g = GENDER[p.gender];
  const ink = t.dark ? "#3A2E26" : t.ink;
  const nameSize = fitOneLine(p.babyName.toUpperCase(), {
    max: 60,
    min: 34,
    width: CW - 200,
    weight: 600,
    family: LUXE,
    letterSpacing: 7,
  });
  const parentSize = fitOneLine(p.parents, {
    max: 84,
    min: 50,
    width: CW - 200,
    weight: 400,
    family: SCRIPT,
  });
  const d = (k: number) => ({
    opacity: ease(f, details + k * 9, details + k * 9 + 20),
    transform: `translateY(${(1 - ease(f, details + k * 9, details + k * 9 + 20)) * 16}px)`,
  });
  return (
    <CardShell>
      <Monogram text={initials(p.parents)} color={ink} />
      <SmallCaps size={40} color="#8A7A6A" style={{ marginTop: 70 }}>
        It&rsquo;s a
      </SmallCaps>
      <div
        style={{
          position: "relative",
          width: "100%",
          height: 330,
          marginTop: 6,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <WriteOn p={ease(f, write, write + 40, io)}>
          <div style={{ fontFamily: SCRIPT, fontSize: 280, lineHeight: 1 }}>
            <Foil colors={g.foil} shine={write + 46}>
              {g.word}
            </Foil>
          </div>
        </WriteOn>
        <Glints
          at={write + 52}
          spots={[
            [110, 95, 46],
            [500, 70, 34],
            [330, 265, 28],
          ]}
        />
      </div>
      <div style={d(0)}>
        <Divider />
      </div>
      <div
        style={{
          ...d(1),
          marginTop: 34,
          fontFamily: LUXE,
          fontWeight: 600,
          fontSize: nameSize,
          letterSpacing: "0.12em",
          color: ink,
          textTransform: "uppercase",
        }}
      >
        {p.babyName}
      </div>
      <SmallCaps size={26} color="#8A7A6A" style={{ ...d(2), marginTop: 18 }}>
        Arriving {p.dueDate}
      </SmallCaps>
      <div
        style={{
          ...d(3),
          marginTop: 40,
          fontFamily: LUXE,
          fontStyle: "italic",
          fontSize: 38,
          color: "#8A7A6A",
        }}
      >
        with love,
      </div>
      <div
        style={{
          ...d(3),
          fontFamily: SCRIPT,
          fontSize: parentSize,
          lineHeight: 1.15,
          color: ink,
        }}
      >
        {p.parents}
      </div>
      {p.sibling && (
        <SmallCaps size={22} color="#8A7A6A" style={{ ...d(4), marginTop: 10 }}>
          {p.sibling}
        </SmallCaps>
      )}
    </CardShell>
  );
};

const Wreath: React.FC<{ letter: string; draw: number }> = ({
  letter,
  draw,
}) => {
  const leaves: React.ReactNode[] = [];
  const N = 13;
  for (const s of [-1, 1]) {
    for (let i = 0; i < N; i++) {
      const a = ((100 - i * 13.5) * Math.PI) / 180;
      const cx = 220 + s * Math.cos(a) * 165;
      const cy = 220 + Math.sin(a) * 165;
      const tang = (Math.atan2(Math.cos(a), -Math.sin(a)) * 180) / Math.PI;
      const vis = Math.min(1, Math.max(0, draw * (N + 4) - i));
      leaves.push(
        <g
          key={`${s}${i}`}
          transform={`translate(${cx} ${cy}) rotate(${s < 0 ? 180 - tang : tang}) scale(${s} 1)`}
          opacity={vis}
        >
          <path
            d="M0 0 C 10 -14, 28 -16, 38 -6 C 26 2, 10 4, 0 0Z"
            fill="none"
            stroke="#B38D4B"
            strokeWidth="2"
            transform={`rotate(${i % 2 ? -32 : 32})`}
          />
        </g>,
      );
    }
  }
  return (
    <div style={{ position: "relative", width: 440, height: 440 }}>
      <svg
        width="440"
        height="440"
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <circle
          cx="220"
          cy="220"
          r="165"
          fill="none"
          stroke="#B38D4B"
          strokeWidth="1.6"
          strokeDasharray={`${draw * 1037} 1037`}
          transform="rotate(100 220 220)"
        />
        {leaves}
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: SCRIPT,
          fontSize: 190,
          opacity: ease(draw * 30, 18, 30),
        }}
      >
        <Foil>{letter}</Foil>
      </div>
    </div>
  );
};

const AnnouncementCard: React.FC<{
  p: LuxeProps;
  t: LuxeTheme;
  write: number;
  rise: number;
}> = ({ p, t, write, rise }) => {
  const f = useCurrentFrame();
  const ink = t.dark ? "#3A2E26" : t.ink;
  const nameSize = fitOneLine(p.babyName, {
    max: 150,
    min: 56,
    width: CW - 180,
    weight: 400,
    family: SCRIPT,
  });
  const parentSize = fitOneLine(p.parents, {
    max: 74,
    min: 46,
    width: CW - 220,
    weight: 400,
    family: SCRIPT,
  });
  const late = (k: number) => ({
    opacity: ease(f, write + 20 + k * 9, write + 40 + k * 9),
  });
  return (
    <CardShell>
      <div
        style={{
          width: 470,
          height: 470,
          marginTop: -14,
          padding: 14,
          background: "#FFFFFF",
          boxShadow: "0 2px 6px rgba(60,40,20,0.12)",
          outline: "1px solid #C9A86688",
          outlineOffset: 8,
        }}
      >
        {p.photo ? (
          <Img
            src={staticFile(p.photo)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "sepia(0.12) contrast(1.02)",
            }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              background: CARD,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Wreath
              letter={babyInitial(p.babyName)}
              draw={ease(f, rise, rise + 90, io)}
            />
          </div>
        )}
      </div>
      <div
        style={{
          position: "relative",
          width: "100%",
          justifyContent: "center",
          height: 190,
          marginTop: 30,
          display: "flex",
          alignItems: "center",
        }}
      >
        <WriteOn p={ease(f, write, write + 40, io)}>
          <div
            style={{ fontFamily: SCRIPT, fontSize: nameSize, lineHeight: 1 }}
          >
            <Foil shine={write + 46}>{p.babyName}</Foil>
          </div>
        </WriteOn>
        <Glints
          at={write + 52}
          spots={[
            [90, 70, 36],
            [560, 120, 28],
          ]}
        />
      </div>
      <SmallCaps size={28} color="#8A7A6A" style={{ ...late(0), marginTop: 6 }}>
        Arriving {p.dueDate}
      </SmallCaps>
      <div style={{ ...late(1), marginTop: 26 }}>
        <Divider />
      </div>
      <div
        style={{
          ...late(2),
          marginTop: 16,
          fontFamily: LUXE,
          fontStyle: "italic",
          fontSize: 36,
          color: "#8A7A6A",
        }}
      >
        with love,
      </div>
      <div
        style={{
          ...late(2),
          fontFamily: SCRIPT,
          fontSize: parentSize,
          lineHeight: 1.15,
          color: ink,
        }}
      >
        {p.parents}
      </div>
      {p.sibling && (
        <SmallCaps
          size={22}
          color="#8A7A6A"
          style={{ ...late(3), marginTop: 6 }}
        >
          {p.sibling}
        </SmallCaps>
      )}
    </CardShell>
  );
};

// ---------- Sahne ----------
const Stage: React.FC<{ p: LuxeProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const t = THEMES[p.theme];
  const S = TIMES[p.mode];
  const reveal = p.mode === "reveal";
  const g = GENDER[p.gender];

  const enter = ease(f, 0, 40);
  const flap = ease(f, S.open[0], S.open[1], io);
  const rise = ease(f, S.rise[0], S.rise[1], io);
  const drop = ease(f, S.drop[0], S.drop[1], io);
  const envDy = (1 - enter) * 500 + drop * drop * 1500;
  const envO = enter * (1 - ease(f, S.drop[0] + 14, S.drop[1]));
  const push = 1 + 0.035 * ease(f, 0, S.crack, io) - 0.035 * drop;

  const inside = ENV_Y + 34;
  const out = inside - 640;
  const cardY =
    inside +
    (out - inside) * rise +
    (CARD_FINAL_Y - out) * drop +
    envDy * (1 - rise);
  const envBottom = ENV_Y + EH + envDy;
  const clipB = Math.max(0, cardY + CH - envBottom);
  const card = (
    <div
      style={{
        position: "absolute",
        left: CARD_X,
        top: cardY,
        transform: `rotate(${-1.2 + 1.8 * drop}deg)`,
        clipPath:
          drop > 0.5 ? "none" : `inset(-100px -100px ${clipB}px -100px)`,
      }}
    >
      {reveal ? (
        <RevealCard p={p} t={t} write={S.write[0]} details={S.details} />
      ) : (
        <AnnouncementCard p={p} t={t} write={S.write[0]} rise={S.rise[0]} />
      )}
    </div>
  );

  const headO =
    ease(f, 10, 40) *
    (1 - ease(f, reveal ? 104 : S.rise[0] - 8, reveal ? 116 : S.rise[0] + 8));
  const headSize = fitOneLine(p.headline, {
    max: 84,
    min: 56,
    width: (W - 180) * 1.9,
    weight: 400,
    family: LUXE,
  });
  const bloom = reveal ? ease(f, S.write[0] - 4, S.write[0] + 50) : 0;

  return (
    <AbsoluteFill>
      <Table t={t} />
      {reveal && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(70% 55% at 50% 48%, ${g.wash} 0%, ${g.wash}00 100%)`,
            opacity: bloom * (t.dark ? 0.55 : 0.95),
          }}
        />
      )}

      {/* Üst yazı */}
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 330,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: headO,
          transform: `translateY(${(1 - ease(f, 10, 40)) * 20}px)`,
        }}
      >
        {reveal ? (
          <>
            <div
              style={{
                fontFamily: SCRIPT,
                fontSize: 104,
                lineHeight: 1.1,
                color: t.ink,
              }}
            >
              {p.parents}
            </div>
            <SmallCaps size={30} color={t.soft} style={{ marginTop: 18 }}>
              Boy or girl?
            </SmallCaps>
          </>
        ) : (
          <>
            <SmallCaps size={28} color={t.soft}>
              {p.parents}
            </SmallCaps>
            <div
              style={{
                marginTop: 22,
                fontFamily: LUXE,
                fontStyle: "italic",
                fontWeight: 400,
                fontSize: headSize,
                lineHeight: 1.08,
                color: t.ink,
              }}
            >
              {p.headline}
            </div>
          </>
        )}
      </div>

      {/* Sayım: III · II · I */}
      {S.count.map((at, i) => {
        if (f < at || f >= at + 30) return null;
        const k = ease(f, at, at + 10);
        const o = k * (1 - ease(f, at + 22, at + 30));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 380,
              textAlign: "center",
              opacity: o,
              transform: `scale(${1.18 - 0.18 * k})`,
            }}
          >
            <div
              style={{
                fontFamily: LUXE,
                fontWeight: 300,
                fontSize: 250,
                lineHeight: 1,
              }}
            >
              <Foil>{["III", "II", "I"][i]}</Foil>
            </div>
          </div>
        );
      })}

      <AbsoluteFill
        style={{ transform: `scale(${push})`, transformOrigin: "50% 60%" }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: envO > 0.001 ? 1 : 0,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `translateY(${envDy}px) rotate(-1.2deg)`,
              transformOrigin: `${W / 2}px ${ENV_Y + EH / 2}px`,
              opacity: envO,
            }}
          >
            <EnvelopeParts
              t={t}
              c={Math.cos(flap * Math.PI)}
              mono={initials(p.parents)}
              crack={S.crack}
              front={false}
            />
          </div>
        </div>
      </AbsoluteFill>

      {/* Kart: zarfın astarı ile cebi arasında görünmesi için zarfı iki katmana bölüyoruz */}
      <AbsoluteFill
        style={{ transform: `scale(${push})`, transformOrigin: "50% 60%" }}
      >
        {card}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translateY(${envDy}px) rotate(-1.2deg)`,
            transformOrigin: `${W / 2}px ${ENV_Y + EH / 2}px`,
            opacity: envO,
            pointerEvents: "none",
          }}
        >
          <EnvelopeParts
            t={t}
            c={Math.cos(flap * Math.PI)}
            mono={initials(p.parents)}
            crack={S.crack}
            front
          />
        </div>
      </AbsoluteFill>

      <Light dark={t.dark} />
      <Drift
        start={S.write[0] - 6}
        petal={reveal ? g.petal : t.dark ? "#C9B79C" : "#E9D8C8"}
      />
    </AbsoluteFill>
  );
};

/** Zarfın altından geçen ipek kurdele (iki ucu ekranın dışına taşar). */
const Ribbon: React.FC<{ color: readonly string[] }> = ({ color }) => {
  const d = `M-80 ${ENV_Y + EH + 150} C 200 ${ENV_Y + EH + 60}, ${ENV_X + 300} ${ENV_Y + EH - 60}, ${W / 2} ${ENV_Y + EH * 0.62} S ${W - 60} ${ENV_Y + EH * 0.3}, ${W + 80} ${ENV_Y + EH * 0.36}`;
  return (
    <svg
      width={W}
      height={H}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        overflow: "visible",
        filter: "drop-shadow(0 8px 6px rgba(40,25,15,0.22))",
      }}
    >
      <defs>
        <linearGradient
          id={`ribbonG${color[0].slice(1)}`}
          x1="0"
          y1="1"
          x2="1"
          y2="0"
        >
          <stop offset="0" stopColor={color[1]} />
          <stop offset="0.3" stopColor={color[0]} />
          <stop offset="0.55" stopColor={color[1]} />
          <stop offset="0.8" stopColor={color[0]} />
          <stop offset="1" stopColor={color[2]} />
        </linearGradient>
      </defs>
      <path
        d={d}
        stroke={`url(#ribbonG${color[0].slice(1)})`}
        strokeWidth="54"
        fill="none"
      />
      <path
        d={d}
        stroke="#FFFFFF"
        strokeOpacity="0.2"
        strokeWidth="10"
        fill="none"
        transform="translate(0 -12)"
      />
      <path
        d={d}
        stroke={color[2]}
        strokeOpacity="0.5"
        strokeWidth="1.5"
        fill="none"
        transform="translate(0 25)"
      />
    </svg>
  );
};

/** Zarfın sağ üst köşesinden taşan gelin duvağı çiçeği (kurutulmuş). */
const BABY_BREATH = Array.from({ length: 9 }, (_, i) => {
  const ang = -0.95 + i * 0.13 + (rand(i, 51) - 0.5) * 0.08;
  const len = 170 + rand(i, 52) * 130;
  return { ang, len, n: 5 + Math.floor(rand(i, 53) * 5) };
});
const BabysBreath: React.FC<{ stem: string }> = ({ stem }) => {
  const f = useCurrentFrame();
  const ox = ENV_X + EW - 90;
  const oy = ENV_Y + 70;
  return (
    <svg
      width={1}
      height={1}
      style={{
        position: "absolute",
        left: ox,
        top: oy,
        overflow: "visible",
        filter: "drop-shadow(4px 8px 5px rgba(40,30,20,0.2))",
      }}
    >
      {BABY_BREATH.map((b, i) => {
        const a = b.ang + Math.sin(f / 80 + i) * 0.012;
        const ex = Math.cos(a) * b.len;
        const ey = Math.sin(a) * b.len;
        return (
          <g key={i}>
            <path
              d={`M0 0 Q ${ex * 0.5 + 10} ${ey * 0.5 - 10} ${ex} ${ey}`}
              stroke={stem}
              strokeWidth="2.2"
              fill="none"
            />
            {Array.from({ length: b.n }, (_, k) => {
              const r = 6 + rand(i * 10 + k, 54) * 5;
              const fx = ex + (rand(i * 10 + k, 55) - 0.5) * 46;
              const fy = ey + (rand(i * 10 + k, 56) - 0.5) * 40;
              return (
                <g key={k}>
                  <line
                    x1={ex}
                    y1={ey}
                    x2={fx}
                    y2={fy}
                    stroke={stem}
                    strokeWidth="1.2"
                  />
                  <circle cx={fx} cy={fy} r={r} fill="#FBF7EE" />
                  <circle
                    cx={fx - r * 0.25}
                    cy={fy - r * 0.25}
                    r={r * 0.45}
                    fill="#FFFFFF"
                  />
                  <circle
                    cx={fx + r * 0.15}
                    cy={fy + r * 0.1}
                    r={r * 0.22}
                    fill="#E8DCC2"
                  />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

/** Zarfı arka (astar, açık kapak) ve ön (cep, kapalı kapak, mühür) katmanlara ayırır. */
export const EnvelopeParts: React.FC<{
  t: LuxeTheme;
  c: number;
  mono: string;
  crack: number;
  front: boolean;
}> = ({ t, c, mono, crack, front }) => {
  const flapFace = (
    <svg
      width={EW}
      height={TIP + 4}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        overflow: "visible",
        transform: `scaleY(${c})`,
        transformOrigin: "50% 0",
        filter: c > 0 ? "drop-shadow(0 6px 6px rgba(60,40,20,0.16))" : "none",
      }}
    >
      <defs>
        <linearGradient id="flapg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ECE3D4" />
          <stop offset="1" stopColor={PAPER} />
        </linearGradient>
      </defs>
      <path
        d={`M0 0 L${EW} 0 L${EW / 2 + 40} ${TIP - 18} Q${EW / 2} ${TIP + 4} ${EW / 2 - 40} ${TIP - 18} Z`}
        fill={c > 0 ? "url(#flapg)" : t.liner}
      />
      {c <= 0 && (
        <path
          d={`M18 6 L${EW - 18} 6 L${EW / 2 + 30} ${TIP - 30} Q${EW / 2} ${TIP - 12} ${EW / 2 - 30} ${TIP - 30} Z`}
          fill="none"
          stroke="#C9A866"
          strokeOpacity="0.7"
          strokeWidth="2"
        />
      )}
    </svg>
  );
  if (!front) {
    return (
      <>
        <Ribbon color={t.seal} />
        <BabysBreath stem={t.sprig} />
        <div
          style={{
            position: "absolute",
            left: ENV_X,
            top: ENV_Y,
            width: EW,
            height: EH,
            background: PAPER,
            borderRadius: 6,
            boxShadow:
              "0 40px 70px rgba(50,35,20,0.28), 0 10px 20px rgba(50,35,20,0.16)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 14,
              bottom: EH * 0.4,
              background: t.liner,
            }}
          />
        </div>
        {c <= 0 && (
          <div style={{ position: "absolute", left: ENV_X, top: ENV_Y }}>
            {flapFace}
          </div>
        )}
      </>
    );
  }
  return (
    <>
      <svg
        width={EW}
        height={EH}
        style={{
          position: "absolute",
          left: ENV_X,
          top: ENV_Y,
          overflow: "visible",
        }}
      >
        <defs>
          <linearGradient id="sideL" x1="0" x2="1">
            <stop offset="0" stopColor="#EEE6D8" />
            <stop offset="1" stopColor={PAPER} />
          </linearGradient>
          <linearGradient id="bottomg" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#F7F2E9" />
            <stop offset="1" stopColor="#EFE7DA" />
          </linearGradient>
        </defs>
        <path
          d={`M0 0 L${EW / 2} ${V} L${EW} 0 L${EW} ${EH} L0 ${EH} Z`}
          fill="url(#sideL)"
        />
        <path
          d={`M0 ${EH} L${EW / 2 - 30} ${V + 40} Q${EW / 2} ${V + 24} ${EW / 2 + 30} ${V + 40} L${EW} ${EH} Z`}
          fill="url(#bottomg)"
          style={{ filter: "drop-shadow(0 -3px 4px rgba(60,40,20,0.10))" }}
        />
        <path
          d={`M0 0 L${EW / 2} ${V} L${EW} 0`}
          fill="none"
          stroke="rgba(80,60,40,0.12)"
          strokeWidth="2"
        />
        <path
          d={`M0 0 L${EW / 2} ${V} L${EW} 0 L${EW} ${EH} L0 ${EH} Z`}
          fill="#000"
          filter="url(#paperTex)"
        />
      </svg>
      {c > 0 && (
        <div style={{ position: "absolute", left: ENV_X, top: ENV_Y }}>
          {flapFace}
        </div>
      )}
      <div style={{ position: "absolute", left: 0, top: ENV_Y + TIP - 12 }}>
        <Seal colors={t.seal} mono={mono} crack={crack} />
      </div>
    </>
  );
};

/** Kâğıt dokusu filtresi (paperTex) ve tüm kareye ince film grenini ekler. Sahnenin en üstüne konur. */
export const LuxeFilters: React.FC = () => (
  <svg
    width={W}
    height={H}
    style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
  >
    <filter id="paperTex" x="0" y="0" width="100%" height="100%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.04 0.07"
        numOctaves="3"
        seed="12"
        result="big"
      />
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.9 0.35"
        numOctaves="1"
        seed="3"
        result="fine"
      />
      <feBlend in="big" in2="fine" mode="multiply" result="mix" />
      <feColorMatrix
        in="mix"
        values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.18  0 0 0 -0.55 0.32"
        result="tex"
      />
      <feComposite in="tex" in2="SourceGraphic" operator="in" />
    </filter>
    <filter id="luxegrain">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.85"
        numOctaves="2"
        seed="5"
      />
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.045 0" />
    </filter>
    <rect width={W} height={H} filter="url(#luxegrain)" />
  </svg>
);

export const LuxeVideo: React.FC<LuxeProps> = (p) => {
  const ready = useFontsReady(luxeFontsLoaded);
  const music =
    p.mode === "reveal" ? "luxe-reveal.wav" : "luxe-announcement.wav";
  return (
    <AbsoluteFill style={{ background: THEMES[p.theme].bg }}>
      {ready && <Stage p={p} />}
      <LuxeFilters />
      {p.music && (
        <Audio
          src={staticFile(`baby-announcement-video/${music}`)}
          volume={(fr) =>
            p.musicVolume *
            interpolate(
              fr,
              [0, 4, DURATION - 40, DURATION - 2],
              [0, 1, 1, 0],
              clamp,
            )
          }
        />
      )}
    </AbsoluteFill>
  );
};

export const LuxeComposition = () => (
  <Folder name="Baby-Luxe">
    <Composition
      id="LuxeReveal"
      component={LuxeVideo}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      schema={luxeSchema}
      defaultProps={defaultLuxeReveal}
    />
    <Composition
      id="LuxeAnnouncement"
      component={LuxeVideo}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      schema={luxeSchema}
      defaultProps={defaultLuxeAnnouncement}
    />
  </Folder>
);
