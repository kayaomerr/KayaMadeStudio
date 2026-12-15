// Yılbaşı gecesi TV geri sayım videosu (1920x1080, yatay).
// Akış: zarif bekleme ekranı + mm:ss sayaç → son 10 saniye dev rakamlar → gece yarısı flaş,
// havai fişekler, "Happy New Year" ve yıl, konfeti. Alıcı videoyu 23:59:00'da (60 sn) ya da
// 23:57:00'da (180 sn) başlatır; gece yarısı tam countdown saniyesinde gelir.
// Havai fişek zamanları schedule.json'da; müzik (scripts/nye-countdown-video/music.mjs) aynı dosyayı okur.
import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  Folder,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { z } from "zod";
import { fitOneLine, useFontsReady } from "../lib/fitText";
import { LUXE, luxeFontsLoaded, SCRIPT } from "../theme";
import schedule from "./schedule.json";

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const CELEB = schedule.celebration; // gece yarısından sonra kaç saniye
const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const easeOut = (x: number) => 1 - (1 - x) ** 3;

// ---------- Temalar ----------
export const THEMES = {
  gold: {
    bg: ["#1C1710", "#0A0907"],
    foil: ["#8A6A30", "#D9B66E", "#FBEBC0", "#B48D47", "#E9CD8E", "#8A6A30"],
    line: "rgba(217,182,110,0.55)",
    soft: "rgba(243,226,190,0.72)",
    bokeh: ["255,214,140", "255,236,200", "232,168,96"],
    fire: ["#F6D58E", "#FFF3D6", "#F0A85A"],
  },
  silver: {
    bg: ["#1C1F25", "#090A0D"],
    foil: ["#70757E", "#C8CDD5", "#FBFCFE", "#9AA0AA", "#DFE2E8", "#70757E"],
    line: "rgba(200,205,213,0.5)",
    soft: "rgba(226,230,238,0.72)",
    bokeh: ["220,230,245", "190,210,255", "235,225,255"],
    fire: ["#EEF2F8", "#A8C8FF", "#D9CCFF"],
  },
  midnight: {
    bg: ["#16244A", "#060B1A"],
    foil: ["#8A6A30", "#D9B66E", "#FBEBC0", "#B48D47", "#E9CD8E", "#8A6A30"],
    line: "rgba(217,182,110,0.5)",
    soft: "rgba(230,222,205,0.75)",
    bokeh: ["255,214,140", "150,190,255", "255,170,195"],
    fire: ["#F6D58E", "#92C6FF", "#FFA2BA"],
  },
} as const;
type Theme = (typeof THEMES)[keyof typeof THEMES];

export const nyeSchema = z.object({
  countdown: z.union([z.literal(60), z.literal(180)]),
  theme: z.enum(["gold", "silver", "midnight"]),
  year: z.string(),
  name: z.string(), // boşsa "New Year's Eve" yazar
  message: z.string(), // gece yarısından sonra yılın altında
  music: z.boolean(),
  musicVolume: z.number().min(0).max(1),
});
export type NyeProps = z.infer<typeof nyeSchema>;

export const defaultNye: NyeProps = {
  countdown: 60,
  theme: "gold",
  year: "2027",
  name: "",
  message: "Cheers to new beginnings",
  music: true,
  musicVolume: 0.9,
};

const grad = (c: readonly string[]) =>
  `linear-gradient(100deg, ${c.join(", ")})`;

/** Altın/gümüş varak yazı; üstünden düzenli bir ışık geçer. */
const Foil: React.FC<{
  t: Theme;
  children: React.ReactNode;
  shine?: number;
  style?: React.CSSProperties;
}> = ({ t, children, shine, style }) => {
  const f = useCurrentFrame();
  const sp =
    shine === undefined
      ? 1
      : 1 - easeOut(interpolate(f, [shine, shine + 34], [0, 1], clamp));
  return (
    <span
      style={{
        display: "inline-block",
        padding: "0.2em 0.3em",
        margin: "-0.2em -0.3em",
        backgroundImage: `linear-gradient(105deg, transparent 0%, transparent 44%, rgba(255,255,255,0.95) 50%, transparent 56%, transparent 100%), ${grad(t.foil)}`,
        backgroundSize: "300% 100%, 260% 100%",
        backgroundPosition: `${sp * 100}% 50%, ${(f * 0.5) % 200}% 50%`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        filter: "drop-shadow(0 0 18px rgba(255,220,150,0.18))",
        ...style,
      }}
    >
      {children}
    </span>
  );
};

const SmallCaps: React.FC<{
  t: Theme;
  size?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ t, size = 30, children, style }) => (
  <div
    style={{
      fontFamily: LUXE,
      fontWeight: 500,
      fontSize: size,
      letterSpacing: size * 0.42,
      textTransform: "uppercase",
      color: t.soft,
      paddingLeft: size * 0.42,
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------- Arka plan ----------
const Backdrop: React.FC<{ t: Theme; glow: number }> = ({ t, glow }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 70% at 50% 48%, ${t.bg[0]} 0%, ${t.bg[1]} 100%)`,
    }}
  >
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 50%, rgba(${t.bokeh[0]},${0.1 * glow}) 0%, transparent 45%)`,
      }}
    />
  </AbsoluteFill>
);

/** Yavaşça yükselen, bulanık ışık daireleri. */
const Bokeh: React.FC<{ t: Theme; boost: number }> = ({ t, boost }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen" }}>
      {new Array(30).fill(0).map((_, i) => {
        const r = 40 + random(`br${i}`) * 140;
        const speed = 6 + random(`bs${i}`) * 14; // px/sn
        const x = random(`bx${i}`) * W + Math.sin(f / 90 + i) * 30 - r;
        const y =
          ((((random(`by${i}`) * (H + 400) - (f / FPS) * speed) % (H + 400)) +
            H +
            400) %
            (H + 400)) -
          200 -
          r;
        const a =
          (0.035 + random(`ba${i}`) * 0.075) *
          (0.7 + 0.3 * Math.sin(f / 40 + i * 2)) *
          boost;
        const c = t.bokeh[i % 3];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(${c},${a}) 0%, rgba(${c},${a * 0.6}) 45%, rgba(${c},0) 70%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Küçük, yanıp sönen yıldız tozları. */
const Dust: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {new Array(110).fill(0).map((_, i) => {
        const o =
          0.15 +
          0.6 *
            Math.max(0, Math.sin(f / (20 + random(`dt${i}`) * 40) + i)) ** 4;
        return (
          <circle
            key={i}
            cx={random(`dx${i}`) * W}
            cy={random(`dy${i}`) * H}
            r={0.8 + random(`dr${i}`) * 1.6}
            fill="#FFF6E2"
            opacity={o}
          />
        );
      })}
    </svg>
  );
};

/** Art deco çerçeve: çift çizgi, köşelerde yelpaze, üst ve altta güneş ışını. */
const DecoFrame: React.FC<{ t: Theme; o: number }> = ({ t, o }) => {
  const fan = (cx: number, cy: number, a0: number) => (
    <g>
      {new Array(7).fill(0).map((_, k) => {
        const a = ((a0 + k * 15) * Math.PI) / 180;
        return (
          <line
            key={k}
            x1={cx + Math.cos(a) * 18}
            y1={cy + Math.sin(a) * 18}
            x2={cx + Math.cos(a) * (k % 2 ? 70 : 96)}
            y2={cy + Math.sin(a) * (k % 2 ? 70 : 96)}
            stroke={t.line}
            strokeWidth={1.5}
          />
        );
      })}
      <circle
        cx={cx}
        cy={cy}
        r={10}
        fill="none"
        stroke={t.line}
        strokeWidth={1.5}
      />
    </g>
  );
  const ray = (cy: number, dir: 1 | -1) => (
    <g>
      {new Array(13).fill(0).map((_, k) => {
        const a = ((180 + 15 * k) * Math.PI) / 180;
        const len = k % 2 ? 34 : 54;
        return (
          <line
            key={k}
            x1={W / 2 + Math.cos(a) * 14}
            y1={cy + dir * Math.sin(a) * 14}
            x2={W / 2 + Math.cos(a) * len}
            y2={cy + dir * Math.sin(a) * len}
            stroke={t.line}
            strokeWidth={1.5}
          />
        );
      })}
      <line x1={W / 2 - 330} y1={cy} x2={W / 2 - 70} y2={cy} stroke={t.line} />
      <line x1={W / 2 + 70} y1={cy} x2={W / 2 + 330} y2={cy} stroke={t.line} />
    </g>
  );
  return (
    <svg width={W} height={H} style={{ position: "absolute", opacity: o }}>
      <rect
        x={48}
        y={48}
        width={W - 96}
        height={H - 96}
        fill="none"
        stroke={t.line}
        strokeWidth={1.5}
      />
      <rect
        x={62}
        y={62}
        width={W - 124}
        height={H - 124}
        fill="none"
        stroke={t.line}
        strokeWidth={0.8}
      />
      {fan(62, 62, 0)}
      {fan(W - 62, 62, 90)}
      {fan(W - 62, H - 62, 180)}
      {fan(62, H - 62, 270)}
      {ray(118, 1)}
      {ray(H - 118, -1)}
    </svg>
  );
};

// ---------- Havai fişek ----------
type Burst = (typeof schedule.bursts)[number];
const KIND = {
  peony: { n: 120, speed: 760, life: 2.3, g: 90, trail: 0.12 },
  ring: { n: 90, speed: 680, life: 2.0, g: 70, trail: 0.1 },
  willow: { n: 96, speed: 500, life: 3.2, g: 150, trail: 0.3 },
} as const;
const DRAG = 2.2;
const pos = (b: Burst, i: number, t: number) => {
  const k = KIND[b.type as keyof typeof KIND];
  const ring = b.type === "ring";
  const a =
    (i / k.n) * Math.PI * 2 + (ring ? 0 : random(`fa${b.t}${i}`) * 0.25);
  const s =
    k.speed * b.size * (ring ? 1 : 0.55 + 0.45 * random(`fs${b.t}${i}`));
  const d = ((1 - Math.exp(-DRAG * t)) / DRAG) * s;
  return [
    b.x + Math.cos(a) * d,
    b.y + Math.sin(a) * d * (ring ? 0.62 : 1) + (k.g * t * t) / 2,
  ];
};

const Fireworks: React.FC<{ t: Theme; at: number }> = ({ t, at }) => {
  const f = useCurrentFrame();
  const now = (f - at) / FPS;
  const out: React.ReactNode[] = [];
  schedule.bursts.forEach((b, bi) => {
    const k = KIND[b.type as keyof typeof KIND];
    const color = t.fire[b.color];
    // Roket: patlamadan 0,9 sn önce aşağıdan yükselir.
    const rt = now - (b.t - 0.9);
    if (rt >= 0 && rt < 0.9) {
      const p = easeOut(rt / 0.9);
      const x0 = b.x + (random(`rx${bi}`) - 0.5) * 160;
      const x = x0 + (b.x - x0) * p;
      const y = H + 30 + (b.y - H - 30) * p;
      const p2 = easeOut(Math.max(0, rt - 0.12) / 0.9);
      out.push(
        <g key={`r${bi}`}>
          <line
            x1={x0 + (b.x - x0) * p2}
            y1={H + 30 + (b.y - H - 30) * p2}
            x2={x}
            y2={y}
            stroke={color}
            strokeOpacity={0.5}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={x} cy={y} r={4} fill="#FFFDF5" />
        </g>,
      );
    }
    const bt = now - b.t;
    if (bt < 0 || bt > k.life) return;
    // Patlama anında parlak çekirdek.
    if (bt < 0.25)
      out.push(
        <circle
          key={`c${bi}`}
          cx={b.x}
          cy={b.y}
          r={30 + bt * 300 * b.size}
          fill="#FFFBEF"
          opacity={(1 - bt / 0.25) * 0.55}
        />,
      );
    for (let i = 0; i < k.n; i++) {
      const life = k.life * (0.8 + 0.2 * random(`fl${b.t}${i}`));
      if (bt > life) continue;
      const [x, y] = pos(b, i, bt);
      const [x2, y2] = pos(b, i, Math.max(0, bt - k.trail));
      let o = (1 - bt / life) ** 1.4;
      if (bt > life * 0.55 && random(`tw${b.t}${i}${f}`) > 0.6) o *= 0.2;
      out.push(
        <line
          key={`${bi}-${i}`}
          x1={x2}
          y1={y2}
          x2={x}
          y2={y}
          stroke={color}
          strokeOpacity={o}
          strokeWidth={b.type === "willow" ? 3.4 : 4.6}
          strokeLinecap="round"
        />,
      );
      if (b.type !== "willow")
        out.push(
          <circle
            key={`h${bi}-${i}`}
            cx={x}
            cy={y}
            r={3.6}
            fill="#FFFDF5"
            opacity={o}
          />,
        );
    }
  });
  return (
    <svg
      width={W}
      height={H}
      style={{
        position: "absolute",
        mixBlendMode: "screen",
        filter:
          "drop-shadow(0 0 5px rgba(255,240,200,0.9)) drop-shadow(0 0 16px rgba(255,220,160,0.5))",
      }}
    >
      {out}
    </svg>
  );
};

/** Gece yarısından sonra yağan konfeti (altın, gümüş, krem). */
const Confetti: React.FC<{ t: Theme; at: number }> = ({ t, at }) => {
  const f = useCurrentFrame();
  const s = (f - at) / FPS;
  if (s < 0) return null;
  const colors = [t.foil[1], t.foil[2], t.foil[4], "#FFFFFF"];
  return (
    <AbsoluteFill>
      {new Array(150).fill(0).map((_, i) => {
        const delay = random(`cd${i}`) * 3 + Math.floor(i / 50) * 7;
        const tt = s - delay;
        if (tt < 0) return null;
        const fall = 110 + random(`cf${i}`) * 120;
        const y = -40 + tt * fall;
        if (y > H + 40) return null;
        const x =
          random(`cx${i}`) * W +
          Math.sin(tt * (1 + random(`cw${i}`) * 2) + i) * 40;
        const rot = tt * (180 + random(`cr${i}`) * 360);
        const flip = Math.cos(tt * (4 + random(`cp${i}`) * 6));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 10,
              height: 18,
              background: colors[i % 4],
              opacity: 0.85,
              transform: `rotate(${rot}deg) scaleX(${flip})`,
              boxShadow: "0 0 6px rgba(255,230,180,0.35)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Sahneler ----------
const mmss = (s: number) =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const Waiting: React.FC<{ p: NyeProps; t: Theme; M: number }> = ({
  p,
  t,
  M,
}) => {
  const f = useCurrentFrame();
  const left = Math.ceil((M - f) / FPS);
  const intro = easeOut(interpolate(f, [0, 40], [0, 1], clamp));
  const out = interpolate(f, [M - 330, M - 300], [1, 0], clamp);
  const progress = f / M;
  // Kişiye özel sürümde isim büyük el yazısıyla başlık olur, "Countdown to 2027" üste geçer.
  const title = p.name || `Countdown to ${p.year}`;
  const titleSize = fitOneLine(title, {
    max: 150,
    min: 90,
    width: 1300,
    weight: 400,
    family: SCRIPT,
  });
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        opacity: intro * out,
        transform: `translateY(${(1 - intro) * 20}px)`,
      }}
    >
      <SmallCaps t={t} size={28} style={{ position: "absolute", top: 180 }}>
        {p.name ? `Countdown to ${p.year}` : "New Year’s Eve"}
      </SmallCaps>
      <div
        style={{
          position: "absolute",
          top: 236,
          fontFamily: SCRIPT,
          fontSize: titleSize,
          lineHeight: 1.3,
          whiteSpace: "nowrap",
        }}
      >
        <Foil t={t}>{title}</Foil>
      </div>
      <div
        style={{
          position: "absolute",
          top: 430,
          fontFamily: LUXE,
          fontWeight: 300,
          fontSize: 300,
          lineHeight: 1,
          fontVariantNumeric: "lining-nums tabular-nums",
          letterSpacing: 6,
        }}
      >
        <Foil t={t}>{mmss(Math.max(0, left))}</Foil>
      </div>
      <div
        style={{
          position: "absolute",
          top: 790,
          width: 760,
          height: 2,
          background: "rgba(255,255,255,0.12)",
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: 2,
            background: grad(t.foil),
            boxShadow: "0 0 10px rgba(255,220,150,0.6)",
          }}
        />
      </div>
      <SmallCaps t={t} size={24} style={{ position: "absolute", top: 830 }}>
        until midnight
      </SmallCaps>
    </AbsoluteFill>
  );
};

const FinalTen: React.FC<{ t: Theme; M: number }> = ({ t, M }) => {
  const f = useCurrentFrame();
  const start = M - 10 * FPS;
  if (f < start - 10 || f >= M + 8) return null;
  const n = Math.max(1, Math.ceil((M - f) / FPS));
  const inSec = (f - (M - n * FPS)) / FPS; // bu saniyenin içinde 0..1
  const k = easeOut(Math.min(1, inSec / 0.35));
  const fadeIn = interpolate(f, [start - 10, start + 6], [0, 1], clamp);
  const lastOut = interpolate(f, [M - 4, M + 8], [1, 0], clamp);
  const R = 330;
  const C = 2 * Math.PI * R;
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        opacity: fadeIn * lastOut,
      }}
    >
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <circle
          cx={W / 2}
          cy={H / 2}
          r={R}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={2}
        />
        <circle
          cx={W / 2}
          cy={H / 2}
          r={R}
          fill="none"
          stroke={t.foil[2]}
          strokeWidth={3}
          strokeDasharray={`${C * (1 - inSec)} ${C}`}
          transform={`rotate(-90 ${W / 2} ${H / 2})`}
          style={{ filter: "drop-shadow(0 0 8px rgba(255,225,160,0.8))" }}
        />
      </svg>
      <div
        style={{
          fontFamily: LUXE,
          fontWeight: 300,
          fontSize: 520,
          lineHeight: 1,
          fontVariantNumeric: "lining-nums",
          opacity: (0.35 + 0.65 * k) * (1 - Math.max(0, inSec - 0.88) / 0.12),
          transform: `scale(${1.25 - 0.25 * k}) translateY(-18px)`,
        }}
      >
        <Foil t={t}>{n}</Foil>
      </div>
    </AbsoluteFill>
  );
};

const Midnight: React.FC<{ p: NyeProps; t: Theme; M: number }> = ({
  p,
  t,
  M,
}) => {
  const f = useCurrentFrame();
  if (f < M) return null;
  const s = f - M;
  const a = easeOut(interpolate(s, [8, 40], [0, 1], clamp));
  const y = easeOut(interpolate(s, [30, 60], [0, 1], clamp));
  const m = easeOut(interpolate(s, [60, 90], [0, 1], clamp));
  const write = interpolate(s, [8, 52], [0, 1], clamp);
  const line = p.name ? `${p.message} · ${p.name}` : p.message;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 190,
          height: 700,
          background:
            "radial-gradient(ellipse 45% 50% at 50% 50%, rgba(0,0,0,0.45) 0%, transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 210,
          fontFamily: SCRIPT,
          fontSize: 210,
          lineHeight: 1.35,
          whiteSpace: "nowrap",
          opacity: a,
          WebkitMaskImage: `linear-gradient(90deg, #000 ${write * 100}%, transparent ${write * 100 + 8}%)`,
          maskImage:
            write >= 1
              ? undefined
              : `linear-gradient(90deg, #000 ${write * 100}%, transparent ${write * 100 + 8}%)`,
        }}
      >
        <Foil t={t} shine={50}>
          Happy New Year
        </Foil>
      </div>
      <div
        style={{
          position: "absolute",
          top: 500,
          fontFamily: LUXE,
          fontWeight: 300,
          fontSize: 250,
          lineHeight: 1,
          letterSpacing: 30,
          paddingLeft: 30,
          fontVariantNumeric: "lining-nums",
          opacity: y,
          transform: `scale(${1.15 - 0.15 * y})`,
        }}
      >
        <Foil t={t} shine={72}>
          {p.year}
        </Foil>
      </div>
      <SmallCaps
        t={t}
        size={fitOneLine(line.toUpperCase(), {
          max: 30,
          min: 18,
          width: 1150,
          weight: 500,
          family: LUXE,
          letterSpacing: 12,
        })}
        style={{
          position: "absolute",
          top: 820,
          opacity: m,
          whiteSpace: "nowrap",
          color: "rgba(255,248,232,0.85)",
        }}
      >
        {line}
      </SmallCaps>
    </AbsoluteFill>
  );
};

// ---------- Ana bileşen ----------
export const CountdownVideo: React.FC<NyeProps> = (p) => {
  const ready = useFontsReady(luxeFontsLoaded);
  const f = useCurrentFrame();
  const t = THEMES[p.theme];
  const M = p.countdown * FPS; // gece yarısı karesi
  const last = interpolate(f, [M - 300, M], [0, 1], clamp);
  const flash = interpolate(f, [M, M + 4, M + 26], [0, 0.85, 0], clamp);
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: t.bg[1] }}>
      <Backdrop t={t} glow={1 + last * 2} />
      <Dust />
      <Bokeh t={t} boost={1 + last * 0.8} />
      <DecoFrame
        t={t}
        o={f < M ? 1 : interpolate(f, [M, M + 30], [1, 0.45], clamp)}
      />
      <Fireworks t={t} at={M} />
      <Waiting p={p} t={t} M={M} />
      <FinalTen t={t} M={M} />
      <Midnight p={p} t={t} M={M} />
      <Confetti t={t} at={M + 6} />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle, #FFFBEF 0%, rgba(255,240,205,0.6) 60%)",
          opacity: flash,
        }}
      />
      {p.music && (
        <Audio
          src={staticFile(`nye-countdown-video/nye-${p.countdown}.wav`)}
          volume={p.musicVolume}
        />
      )}
    </AbsoluteFill>
  );
};

const calculateMetadata: CalculateMetadataFunction<NyeProps> = ({ props }) => ({
  durationInFrames: (props.countdown + CELEB) * FPS,
});

export const NyeComposition = () => (
  <Folder name="NYE-Countdown">
    <Composition
      id="NyeCountdown"
      component={CountdownVideo}
      schema={nyeSchema}
      defaultProps={defaultNye}
      calculateMetadata={calculateMetadata}
      durationInFrames={(60 + CELEB) * FPS}
      fps={FPS}
      width={W}
      height={H}
    />
  </Folder>
);
