// Bebek duyurusu ve cinsiyet açıklama videosu (dikey 1080x1920, 18 sn, müzikli).
// Telefonda paylaşılmak için: Instagram hikâyesi / Reels, WhatsApp, mesaj.
//   mode "announcement": yumuşak pastel ninni; başlık, polaroid (ultrason fotoğrafı ya da çizim),
//                        tahmini doğum tarihi ve kapanış kartı.
//   mode "reveal":       "Boy or girl?" + balonlar, 3-2-1 sayımı, 8. saniyede renk patlaması ve
//                        konfeti ile "It's a Girl!/Boy!", ardından isim ve tarih.
// Müzikteki vuruşlar (sayım, patlama) aşağıdaki kare zamanlarıyla aynıdır (scripts/baby-announcement-video/music.mjs).
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Folder,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { z } from "zod";
import { fitOneLine, useFontsReady } from "../lib/fitText";
import { editorialFontsLoaded, FONT, fontsLoaded, HAND, SERIF } from "../theme";

export const FPS = 30;
export const DURATION = 18 * FPS;
const W = 1080;
const H = 1920;
const COUNT = [120, 160, 200]; // 3, 2, 1
const REVEAL = 240; // 8. saniye
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const allFonts = Promise.all([fontsLoaded, editorialFontsLoaded]);

export const PALETTES = {
  sage: {
    bg: "#EEF1E7",
    bg2: "#DFE7D6",
    accent: "#93B08A",
    deep: "#4C6845",
    gold: "#D8B26E",
  },
  blush: {
    bg: "#F9EEEA",
    bg2: "#F1DCD6",
    accent: "#E2A49C",
    deep: "#9A524C",
    gold: "#D8B26E",
  },
  sky: {
    bg: "#EDF3F8",
    bg2: "#DAE7F1",
    accent: "#8EB4D4",
    deep: "#3F6788",
    gold: "#D8B26E",
  },
  cream: {
    bg: "#F7F1E6",
    bg2: "#EEE3CF",
    accent: "#D3B07C",
    deep: "#7A5C33",
    gold: "#C9A063",
  },
  lavender: {
    bg: "#F2EFF8",
    bg2: "#E3DDF0",
    accent: "#ADA0D2",
    deep: "#5D4F8C",
    gold: "#D8B26E",
  },
} as const;
const GENDER = {
  girl: { color: "#F3A9BB", light: "#FBDDE4", deep: "#B04D6A", word: "Girl" },
  boy: { color: "#8FC3E8", light: "#D8EBF8", deep: "#2F6C9C", word: "Boy" },
} as const;

export const babySchema = z.object({
  mode: z.enum(["announcement", "reveal"]),
  gender: z.enum(["girl", "boy"]), // yalnızca açıklama videosunda
  babyName: z.string(), // "Baby Miller" ya da bebeğin adı
  parents: z.string(), // "Emma & Jake"
  dueDate: z.string(), // "May 2027"
  headline: z.string(), // duyurunun ilk cümlesi
  photo: z.string(), // public/ altındaki yol; boşsa çizim
  sibling: z.string(), // "" ya da "Promoted to big sister: Lily"
  palette: z.enum(["sage", "blush", "sky", "cream", "lavender"]),
  music: z.boolean(),
  musicVolume: z.number().min(0).max(1),
});
export type BabyProps = z.infer<typeof babySchema>;

export const defaultAnnouncement: BabyProps = {
  mode: "announcement",
  gender: "girl",
  babyName: "Baby Miller",
  parents: "Emma & Jake",
  dueDate: "May 2027",
  headline: "Something little is on the way",
  photo: "",
  sibling: "",
  palette: "sage",
  music: true,
  musicVolume: 0.7,
};
export const defaultReveal: BabyProps = {
  ...defaultAnnouncement,
  mode: "reveal",
  palette: "cream",
};

// ---------- Küçük yardımcılar ----------
const rand = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
const pop = (frame: number, at: number, damping = 13) =>
  spring({
    frame: frame - at,
    fps: FPS,
    config: { damping, stiffness: 140, mass: 0.8 },
  });

/** Belirdiği andan kaybolduğu ana kadar yumuşak görünürlük (yukarı kayarak girer). */
const Reveal: React.FC<{
  at: number;
  out?: number;
  dy?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at, out, dy = 40, style, children }) => {
  const f = useCurrentFrame();
  const inn = ease(f, at, at + 22);
  const o = out === undefined ? 1 : 1 - ease(f, out, out + 14);
  return (
    <div
      style={{
        opacity: inn * o,
        transform: `translateY(${(1 - inn) * dy - (1 - o) * 30}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Center: React.FC<{
  top: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ top, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: 80,
      right: 80,
      top,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      ...style,
    }}
  >
    {children}
  </div>
);

const Eyebrow: React.FC<{
  color: string;
  children: React.ReactNode;
  size?: number;
}> = ({ color, children, size = 30 }) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: "0.32em",
      textTransform: "uppercase",
      color,
      paddingLeft: "0.32em",
    }}
  >
    {children}
  </div>
);

// ---------- Süsler ----------
const Cloud: React.FC<{
  x: number;
  y: number;
  s: number;
  color?: string;
  opacity?: number;
}> = ({ x, y, s, color = "#FFFFFF", opacity = 0.85 }) => (
  <svg
    style={{
      position: "absolute",
      left: x,
      top: y,
      overflow: "visible",
      opacity,
    }}
    width={260 * s}
    height={120 * s}
    viewBox="0 0 260 120"
  >
    <g fill={color}>
      <circle cx="70" cy="78" r="42" />
      <circle cx="122" cy="58" r="56" />
      <circle cx="182" cy="76" r="44" />
      <rect x="40" y="76" width="180" height="44" rx="22" />
    </g>
  </svg>
);

const Sparkle: React.FC<{
  x: number;
  y: number;
  size: number;
  color: string;
  opacity: number;
  rot?: number;
}> = ({ x, y, size, color, opacity, rot = 0 }) => (
  <svg
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      opacity,
      transform: `rotate(${rot}deg)`,
    }}
    width={size}
    height={size}
    viewBox="-10 -10 20 20"
  >
    <path
      d="M0 -10 C1 -2 2 -1 10 0 C2 1 1 2 0 10 C-1 2 -2 1 -10 0 C-2 -1 -1 -2 0 -10Z"
      fill={color}
    />
  </svg>
);

const Heart: React.FC<{
  size: number;
  color: string;
  style?: React.CSSProperties;
}> = ({ size, color, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={style}>
    <path
      d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 2.9 4.5 6.6 4.5c2.2 0 3.9 1.3 5.4 3.2 1.5-1.9 3.2-3.2 5.4-3.2 3.7 0 5.7 3.9 4.2 7.2C19.5 16.4 12 21 12 21z"
      fill={color}
    />
  </svg>
);

/** Arka plan: hafif kâğıt dokusu, süzülen bulutlar ve yanıp sönen yıldızlar. */
const Sky: React.FC<{
  bg: string;
  bg2: string;
  star: string;
  cloud?: string;
}> = ({ bg, bg2, star, cloud }) => {
  const f = useCurrentFrame();
  const clouds = [
    { y: 150, s: 1.1, v: 0.35, x0: 40 },
    { y: 520, s: 0.7, v: 0.55, x0: 700 },
    { y: 1380, s: 0.9, v: 0.3, x0: 520 },
    { y: 1700, s: 1.2, v: 0.45, x0: -120 },
  ];
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 80% at 50% 35%, ${bg} 0%, ${bg2} 100%)`,
      }}
    >
      {clouds.map((c, i) => {
        const span = W + 400;
        const x = ((((c.x0 + f * c.v + 200) % span) + span) % span) - 300;
        return (
          <Cloud
            key={i}
            x={x}
            y={c.y + Math.sin(f / 50 + i) * 8}
            s={c.s}
            color={cloud}
            opacity={0.75}
          />
        );
      })}
      {Array.from({ length: 16 }, (_, i) => {
        const tw =
          0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f / (14 + rand(i) * 12) + i * 2));
        return (
          <Sparkle
            key={i}
            x={60 + rand(i, 2) * (W - 120)}
            y={80 + rand(i, 3) * (H - 160)}
            size={16 + rand(i, 4) * 22}
            color={star}
            opacity={tw * 0.8}
            rot={f * 0.3 + i * 20}
          />
        );
      })}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <filter id="babygrain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed="3"
          />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.05 0" />
        </filter>
        <rect width={W} height={H} filter="url(#babygrain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Fotoğraf yoksa: bulutun üstünde uyuyan hilal ay ve yıldızlar. */
const MoonArt: React.FC<{ bg: string; accent: string; gold: string }> = ({
  bg,
  accent,
  gold,
}) => {
  const f = useCurrentFrame();
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 600 600"
      style={{ background: bg }}
    >
      <defs>
        <mask id="crescent">
          <rect width="600" height="600" fill="white" />
          <circle cx="360" cy="215" r="130" fill="black" />
        </mask>
      </defs>
      <g transform={`translate(0 ${Math.sin(f / 30) * 8})`}>
        <circle cx="290" cy="270" r="150" fill={gold} mask="url(#crescent)" />
        <path
          d="M210 300 q12 10 24 0"
          stroke="#7A5C33"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="205" cy="330" r="12" fill="#F2A7A0" opacity="0.6" />
      </g>
      <g fill="#FFFFFF">
        <circle cx="200" cy="470" r="62" />
        <circle cx="280" cy="440" r="80" />
        <circle cx="370" cy="470" r="62" />
        <rect x="150" y="470" width="280" height="62" rx="31" />
      </g>
      {[
        [470, 150, 26],
        [520, 300, 16],
        [110, 160, 18],
        [460, 420, 14],
      ].map(([x, y, s], i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) scale(${(s / 10) * (0.85 + 0.15 * Math.sin(f / 12 + i))})`}
        >
          <path
            d="M0 -10 C1 -2 2 -1 10 0 C2 1 1 2 0 10 C-1 2 -2 1 -10 0 C-2 -1 -1 -2 0 -10Z"
            fill={i % 2 ? accent : gold}
          />
        </g>
      ))}
    </svg>
  );
};

const Polaroid: React.FC<{
  photo: string;
  width: number;
  rot: number;
  caption?: React.ReactNode;
  art: React.ReactNode;
  tape: string;
}> = ({ photo, width, rot, caption, art, tape }) => {
  const pad = width * 0.06;
  const inner = width - pad * 2;
  return (
    <div
      style={{
        position: "relative",
        width,
        padding: pad,
        paddingBottom: pad * 3.4,
        background: "#FFFDF9",
        borderRadius: 6,
        boxShadow:
          "0 30px 60px rgba(60,45,30,0.22), 0 4px 10px rgba(60,45,30,0.12)",
        transform: `rotate(${rot}deg)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -26,
          left: "50%",
          width: 180,
          height: 52,
          marginLeft: -90,
          background: tape,
          opacity: 0.85,
          transform: "rotate(-3deg)",
          boxShadow: "0 2px 4px rgba(0,0,0,0.06)",
        }}
      />
      <div
        style={{
          width: inner,
          height: inner,
          overflow: "hidden",
          borderRadius: 2,
          background: "#222",
        }}
      >
        {photo ? (
          <Img
            src={staticFile(photo)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          art
        )}
      </div>
      {caption && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: pad * 0.55,
            textAlign: "center",
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
};

// ---------- Duyuru videosu ----------
const Announcement: React.FC<{ p: BabyProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const c = PALETTES[p.palette];
  const words = p.headline.split(/\s+/).filter(Boolean);
  const headSize = fitOneLine(
    words.reduce((a, b) => (a.length > b.length ? a : b), ""),
    { max: 130, min: 70, width: W - 200, weight: 400, family: SERIF },
  );
  const nameSize = fitOneLine(p.babyName, {
    max: 120,
    min: 60,
    width: 600,
    weight: 500,
    family: HAND,
  });
  const bigName = fitOneLine(p.babyName, {
    max: 170,
    min: 80,
    width: W - 180,
    weight: 500,
    family: HAND,
  });
  const dateSize = fitOneLine(p.dueDate, {
    max: 190,
    min: 90,
    width: W - 180,
    weight: 400,
    family: SERIF,
  });
  const parentSize = fitOneLine(`with love, ${p.parents}`, {
    max: 64,
    min: 36,
    width: W - 200,
    weight: 500,
    family: HAND,
  });

  // Polaroid: 90. karede düşer, 270'te yukarı kayıp gider.
  const drop = pop(f, 96, 12);
  const polOut = ease(f, 262, 290);
  return (
    <AbsoluteFill>
      <Sky bg={c.bg} bg2={c.bg2} star={c.gold} />

      {/* 1. Başlık, kelime kelime */}
      <Center top={760}>
        <Reveal at={6} out={84}>
          <Eyebrow color={c.deep}>{p.parents}</Eyebrow>
        </Reveal>
        <div
          style={{
            marginTop: 50,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            columnGap: headSize * 0.28,
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: headSize,
            lineHeight: 1.12,
            color: c.deep,
          }}
        >
          {words.map((w, i) => (
            <Reveal key={i} at={16 + i * 7} out={84} dy={30}>
              {w}
            </Reveal>
          ))}
        </div>
        <Reveal
          at={16 + words.length * 7 + 6}
          out={84}
          style={{ marginTop: 50 }}
        >
          <Heart size={70} color={c.accent} />
        </Reveal>
      </Center>

      {/* 2. Polaroid */}
      {f >= 90 && f < 300 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 400,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: 1 - polOut,
            transform: `translateY(${(1 - drop) * -900 - polOut * 120}px)`,
          }}
        >
          <Reveal at={110} style={{ marginBottom: 70 }}>
            <Eyebrow color={c.deep}>Hello, little one</Eyebrow>
          </Reveal>
          <Polaroid
            photo={p.photo}
            width={760}
            rot={-3 + Math.sin(f / 40) * 1.2}
            tape={c.accent}
            art={<MoonArt bg={c.bg2} accent={c.accent} gold={c.gold} />}
            caption={
              <Reveal at={140} dy={14}>
                <div
                  style={{
                    fontFamily: HAND,
                    fontWeight: 500,
                    fontSize: nameSize,
                    color: "#3B3128",
                    lineHeight: 1,
                  }}
                >
                  {p.babyName}
                </div>
              </Reveal>
            }
          />
        </div>
      )}

      {/* 3. Tarih */}
      {f >= 270 && f < 440 && (
        <Center top={800}>
          <Reveal at={278} out={398}>
            <Eyebrow color={c.deep}>Arriving</Eyebrow>
          </Reveal>
          <Reveal at={288} out={398} style={{ marginTop: 30 }}>
            <div
              style={{
                fontFamily: SERIF,
                fontSize: dateSize,
                lineHeight: 1.05,
                color: c.deep,
              }}
            >
              {p.dueDate}
            </div>
          </Reveal>
          <Reveal at={306} out={398} style={{ marginTop: 40 }}>
            <div
              style={{
                width: interpolate(f, [306, 338], [0, 260], clamp),
                height: 3,
                background: c.accent,
                borderRadius: 2,
              }}
            />
          </Reveal>
          <Reveal at={318} out={398} style={{ marginTop: 50 }}>
            <div
              style={{
                fontFamily: HAND,
                fontWeight: 500,
                fontSize: parentSize,
                color: "#4A3E33",
              }}
            >
              with love, {p.parents}
            </div>
          </Reveal>
          {p.sibling && (
            <Reveal at={338} out={398} style={{ marginTop: 34 }}>
              <div
                style={{
                  fontFamily: FONT,
                  fontWeight: 600,
                  fontSize: 38,
                  color: c.deep,
                }}
              >
                {p.sibling}
              </div>
            </Reveal>
          )}
        </Center>
      )}

      {/* 4. Kapanış kartı */}
      {f >= 404 && (
        <Center top={700}>
          <div
            style={{
              transform: `scale(${0.6 + 0.4 * pop(f, 410)})`,
              opacity: ease(f, 408, 420),
            }}
          >
            <Heart size={120} color={c.accent} />
          </div>
          <Reveal at={420} style={{ marginTop: 40 }}>
            <div
              style={{
                fontFamily: HAND,
                fontWeight: 500,
                fontSize: bigName,
                color: c.deep,
                lineHeight: 1,
              }}
            >
              {p.babyName}
            </div>
          </Reveal>
          <Reveal at={432} style={{ marginTop: 50 }}>
            <Eyebrow color="#4A3E33" size={34}>
              Arriving {p.dueDate}
            </Eyebrow>
          </Reveal>
          <Reveal at={444} style={{ marginTop: 36 }}>
            <div
              style={{
                fontFamily: FONT,
                fontWeight: 500,
                fontSize: 40,
                color: "#6B5D50",
              }}
            >
              {p.parents}
            </div>
          </Reveal>
        </Center>
      )}
    </AbsoluteFill>
  );
};

// ---------- Cinsiyet açıklama videosu ----------
const Balloon: React.FC<{
  x: number;
  y: number;
  color: string;
  phase: number;
  label: string;
}> = ({ x, y, color, phase, label }) => {
  const f = useCurrentFrame();
  const swing = Math.sin(f / 22 + phase) * 6;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 150,
        top: y + Math.sin(f / 30 + phase) * 14,
        width: 300,
        height: 620,
        transform: `rotate(${swing}deg)`,
        transformOrigin: "50% 100%",
      }}
    >
      <svg
        width="300"
        height="620"
        viewBox="0 0 300 620"
        style={{ overflow: "visible" }}
      >
        <path
          d="M150 372 C 130 430, 175 480, 150 540 S 140 600, 150 620"
          stroke="#8A7C6E"
          strokeWidth="3"
          fill="none"
        />
        <path d="M150 360 l-16 20 h32z" fill={color} />
        <ellipse cx="150" cy="190" rx="135" ry="172" fill={color} />
        <ellipse
          cx="100"
          cy="110"
          rx="28"
          ry="52"
          fill="#FFFFFF"
          opacity="0.35"
          transform="rotate(-25 100 110)"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: 64,
          color: "#FFFFFF",
          textShadow: "0 2px 8px rgba(0,0,0,0.12)",
        }}
      >
        {label}
      </div>
    </div>
  );
};

const CONFETTI = Array.from({ length: 150 }, (_, i) => ({
  a: rand(i, 5) * Math.PI * 2,
  v: 18 + rand(i, 6) * 34,
  w: 14 + rand(i, 7) * 16,
  h: 8 + rand(i, 8) * 10,
  spin: (rand(i, 9) - 0.5) * 30,
  c: i % 5,
  round: rand(i, 10) > 0.75,
}));
const RAIN = Array.from({ length: 70 }, (_, i) => ({
  x: rand(i, 11) * W,
  speed: 5 + rand(i, 12) * 6,
  off: rand(i, 13) * H,
  w: 12 + rand(i, 14) * 14,
  c: i % 5,
  spin: (rand(i, 15) - 0.5) * 16,
}));

const Confetti: React.FC<{ colors: string[] }> = ({ colors }) => {
  const f = useCurrentFrame() - REVEAL;
  if (f < 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {CONFETTI.map((p, i) => {
        const t = f;
        const drag = (1 - Math.exp(-t / 12)) * 12; // hızlı patlayıp yavaşlar
        const x = W / 2 + Math.cos(p.a) * p.v * drag + Math.sin(t / 8 + i) * 10;
        const y = 820 + Math.sin(p.a) * p.v * drag + t * t * 0.045;
        if (y > H + 60) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: p.w,
              height: p.round ? p.w : p.h,
              borderRadius: p.round ? "50%" : 2,
              background: colors[p.c],
              transform: `rotate(${t * p.spin}deg) scaleY(${Math.cos(t / 5 + i)})`,
            }}
          />
        );
      })}
      {RAIN.map((p, i) => {
        const start = 20 + (i % 30);
        if (f < start) return null;
        const y =
          ((p.off + (f - start) * p.speed) % (H + 200)) -
          100 -
          (f - start < 40 ? p.off : 0);
        return (
          <div
            key={`r${i}`}
            style={{
              position: "absolute",
              left: p.x + Math.sin(f / 15 + i) * 30,
              top: y,
              width: p.w,
              height: p.w * 0.55,
              borderRadius: 2,
              background: colors[p.c],
              opacity: 0.9,
              transform: `rotate(${f * p.spin}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const GenderReveal: React.FC<{ p: BabyProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const c = PALETTES[p.palette];
  const g = GENDER[p.gender];
  const nameSize = fitOneLine(p.babyName, {
    max: 130,
    min: 60,
    width: W - 200,
    weight: 500,
    family: HAND,
  });
  const parentSize = fitOneLine(`with love, ${p.parents}`, {
    max: 60,
    min: 34,
    width: W - 200,
    weight: 500,
    family: HAND,
  });

  // Renk dalgası merkezden yayılır.
  const wave = interpolate(f, [REVEAL, REVEAL + 24], [0, 1500], {
    ...clamp,
    easing: (t) => 1 - (1 - t) ** 2,
  });
  const flash = interpolate(
    f,
    [REVEAL, REVEAL + 3, REVEAL + 16],
    [0, 0.9, 0],
    clamp,
  );
  const word = pop(f, REVEAL + 4, 9);
  const lift = ease(f, 372, 400); // "It's a Girl!" yukarı kayar, detaylar gelir
  const shake =
    f >= COUNT[2] + 25 && f < REVEAL
      ? Math.sin(f * 2.2) * ((f - COUNT[2] - 25) / 15) * 6
      : 0;

  return (
    <AbsoluteFill>
      <Sky bg={c.bg} bg2={c.bg2} star={c.gold} />

      {/* 1. Merak: balonlar */}
      {f < 130 && (
        <AbsoluteFill style={{ opacity: 1 - ease(f, 108, 124) }}>
          <Center top={250}>
            <Reveal at={4}>
              <Eyebrow color={c.deep}>{p.parents}</Eyebrow>
            </Reveal>
            <Reveal at={14} style={{ marginTop: 40 }}>
              <div
                style={{
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  fontSize: 150,
                  lineHeight: 1.02,
                  color: "#3B3128",
                }}
              >
                Boy <span style={{ fontSize: 90, color: c.gold }}>or</span>{" "}
                girl?
              </div>
            </Reveal>
          </Center>
          <div
            style={{
              opacity: ease(f, 24, 44),
              transform: `translateY(${(1 - ease(f, 24, 60)) * 400}px)`,
            }}
          >
            <Balloon
              x={340}
              y={760}
              color={GENDER.boy.color}
              phase={0}
              label="Boy"
            />
            <Balloon
              x={740}
              y={720}
              color={GENDER.girl.color}
              phase={2}
              label="Girl"
            />
          </div>
          <Center top={1560}>
            <Reveal at={40}>
              <div
                style={{
                  fontFamily: HAND,
                  fontWeight: 500,
                  fontSize: nameSize * 0.8,
                  color: c.deep,
                }}
              >
                {p.babyName}
              </div>
            </Reveal>
            <Reveal at={52} style={{ marginTop: 16 }}>
              <Eyebrow color="#6B5D50" size={28}>
                Due {p.dueDate}
              </Eyebrow>
            </Reveal>
          </Center>
        </AbsoluteFill>
      )}

      {/* 2. Sayım */}
      {f >= COUNT[0] - 4 && f < REVEAL + 6 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            transform: `translateX(${shake}px)`,
          }}
        >
          <Reveal
            at={COUNT[0] - 4}
            dy={0}
            style={{ position: "absolute", top: 520 }}
          >
            <Eyebrow color={c.deep}>Ready?</Eyebrow>
          </Reveal>
          {COUNT.map((at, i) => {
            if (f < at || f >= at + 40) return null;
            const s = pop(f, at, 10);
            const o = 1 - ease(f, at + 30, at + 40);
            const ring = interpolate(f, [at, at + 40], [0, 1], clamp);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  width: 560,
                  height: 560,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: o,
                }}
              >
                <svg width="560" height="560" style={{ position: "absolute" }}>
                  <circle
                    cx="280"
                    cy="280"
                    r="250"
                    stroke={c.bg2}
                    strokeWidth="10"
                    fill="#FFFFFFAA"
                  />
                  <circle
                    cx="280"
                    cy="280"
                    r="250"
                    stroke={[GENDER.boy.color, GENDER.girl.color, c.gold][i]}
                    strokeWidth="10"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${ring * 1571} 1571`}
                    transform="rotate(-90 280 280)"
                  />
                </svg>
                <div
                  style={{
                    fontFamily: SERIF,
                    fontSize: 340,
                    lineHeight: 1,
                    color: "#3B3128",
                    transform: `scale(${0.4 + 0.6 * s})`,
                  }}
                >
                  {3 - i}
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {/* 3. Açıklama */}
      {f >= REVEAL && (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              left: W / 2 - wave,
              top: 820 - wave,
              width: wave * 2,
              height: wave * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${g.light} 0%, ${g.color} 100%)`,
            }}
          />
          <Sky
            bg="transparent"
            bg2="transparent"
            star="#FFFFFF"
            cloud="#FFFFFF"
          />
          <Confetti colors={[g.color, g.deep, "#FFFFFF", c.gold, g.light]} />
          <Center top={560 - lift * 230}>
            <div
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: 110,
                color: g.deep,
                opacity: ease(f, REVEAL + 2, REVEAL + 10),
                textShadow: "0 3px 0 #FFFFFF99, 0 6px 24px #FFFFFFAA",
              }}
            >
              It&rsquo;s a
            </div>
            <div
              style={{
                fontFamily: SERIF,
                fontSize: 300,
                lineHeight: 0.95,
                color: g.deep,
                transform: `scale(${0.3 + 0.7 * word}) rotate(${(1 - word) * -8}deg)`,
                textShadow: "0 5px 0 #FFFFFFAA, 0 10px 40px #FFFFFFCC",
              }}
            >
              {g.word}!
            </div>
          </Center>
          <Center top={1100}>
            <Reveal at={384}>
              <div
                style={{
                  background: "#FFFFFFE6",
                  borderRadius: 40,
                  padding: "56px 80px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  boxShadow: `0 20px 60px ${g.deep}33`,
                }}
              >
                <div
                  style={{
                    fontFamily: HAND,
                    fontWeight: 500,
                    fontSize: nameSize,
                    color: g.deep,
                    lineHeight: 1,
                  }}
                >
                  {p.babyName}
                </div>
                <div style={{ marginTop: 30 }}>
                  <Eyebrow color="#4A3E33" size={32}>
                    Arriving {p.dueDate}
                  </Eyebrow>
                </div>
                <div
                  style={{
                    marginTop: 26,
                    fontFamily: HAND,
                    fontWeight: 500,
                    fontSize: parentSize,
                    color: "#5B4E42",
                  }}
                >
                  with love, {p.parents}
                </div>
                {p.sibling && (
                  <div
                    style={{
                      marginTop: 14,
                      fontFamily: FONT,
                      fontWeight: 600,
                      fontSize: 34,
                      color: g.deep,
                    }}
                  >
                    {p.sibling}
                  </div>
                )}
              </div>
            </Reveal>
          </Center>
          <AbsoluteFill style={{ background: "#FFFFFF", opacity: flash }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const BabyVideo: React.FC<BabyProps> = (p) => {
  const ready = useFontsReady(allFonts);
  const music = p.mode === "reveal" ? "reveal.wav" : "lullaby.wav";
  return (
    <AbsoluteFill
      style={{ fontFamily: FONT, background: PALETTES[p.palette].bg }}
    >
      {ready &&
        (p.mode === "reveal" ? <GenderReveal p={p} /> : <Announcement p={p} />)}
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

export const BabyComposition = () => (
  <Folder name="Baby-Announcement">
    <Composition
      id="BabyAnnouncement"
      component={BabyVideo}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      schema={babySchema}
      defaultProps={defaultAnnouncement}
    />
    <Composition
      id="GenderReveal"
      component={BabyVideo}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      schema={babySchema}
      defaultProps={defaultReveal}
    />
  </Folder>
);
