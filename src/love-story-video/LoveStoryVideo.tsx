// "Our Love Story": alıcının fotoğraflarından premium aşk hikâyesi videosu. Dikey 1080x1920.
//   1. Keten masada mumdan mühürlü zarf; mühür kırılır, kapak açılır, kabartma kapak kartı çıkar
//      (başlık, isimler altın varak el yazısıyla, "Since June 2019").
//   2. Fotoğraflar, fildişi paspartulu el yapımı kâğıt baskılar olarak tek tek masaya düşer;
//      baskı yere değince fotoğraf filmdeki gibi "banyo olur", altına notu yazılır. Önceki baskılar
//      altta üst üste birikir.
//   3. Final kartı yığının üstüne düşer: "Happy Valentine's Day" (ya da yıl dönümü, doğum günü),
//      mesaj ve imza; altın varak ve yapraklar süzülür.
// Süre fotoğraf sayısına göre değişir: INTRO + n * PH + FIN kare. Müzik aynı zamanlarla üretilir
// (scripts/love-story-video/music.mjs).
import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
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
import {
  CARD_FINAL_Y,
  CARD_X,
  CardShell,
  CH,
  clamp,
  CW,
  Divider,
  Drift,
  ease,
  EH,
  EnvelopeParts,
  ENV_Y,
  Foil,
  Glints,
  H,
  initials,
  io,
  Light,
  LuxeFilters,
  LuxeTheme,
  Monogram,
  PaperTexture,
  rand,
  SmallCaps,
  Table,
  W,
  WriteOn,
  deckle,
} from "../baby-announcement-video/LuxeVideo";

export const FPS = 30;
// Zaman çizelgesi (kare). Müzik betiği aynı sayıları kullanır.
export const T = {
  crack: 84,
  open: [88, 118],
  rise: [114, 174],
  drop: [170, 220],
  write: [216, 256],
  intro: 300, // ilk baskı bu karede düşmeye başlar
  ph: 105, // her fotoğrafın ekranda tek başına kaldığı süre (3,5 sn)
  land: 26, // baskının masaya inme süresi
  fin: 300, // final kartı ve kapanış (10 sn)
} as const;
/** hold: kapak kartı okunsun diye fotoğraflardan önce beklenen ölçü sayısı (davetiyede 2). */
export const durationFor = (n: number, hold = 0) =>
  T.intro + (hold + n) * T.ph + T.fin;

export const LOVE_THEMES: Record<
  "rouge" | "ivory" | "noir" | "midnight",
  LuxeTheme
> = {
  rouge: {
    bg: "#EAD9D1",
    bg2: "#CDAFA5",
    ink: "#41252A",
    soft: "#87605F",
    seal: ["#B23445", "#78141F", "#4A0A12"],
    liner: "#6E1623",
    sprig: "#9C8F84",
    dark: false,
  },
  ivory: {
    bg: "#E6DCCD",
    bg2: "#CFC1AD",
    ink: "#3A2E26",
    soft: "#7A6A5C",
    seal: ["#C2A062", "#8E6E36", "#5E4720"],
    liner: "#3F4A3C",
    sprig: "#8F9A8B",
    dark: false,
  },
  noir: {
    bg: "#2B2629",
    bg2: "#0F0C0E",
    ink: "#F2E9DA",
    soft: "#BDB2A4",
    seal: ["#D8B878", "#A3824A", "#6E5429"],
    liner: "#1C1719",
    sprig: "#5E5658",
    dark: true,
  },
  // Yılbaşı: gece mavisi keten, altın mühür.
  midnight: {
    bg: "#22304D",
    bg2: "#0A1122",
    ink: "#F2E8D2",
    soft: "#B8B3A6",
    seal: ["#DCC07F", "#A8874C", "#6E5429"],
    liner: "#121C33",
    sprig: "#4E5A74",
    dark: true,
  },
};
const PETAL = {
  rouge: "#C9606C",
  ivory: "#E9D8C8",
  noir: "#B58A8E",
  midnight: "#D9BC7A",
} as const;

export const OCCASIONS = {
  valentine: "Happy Valentine's Day",
  anniversary: "Happy Anniversary",
  birthday: "Happy Birthday",
  love: "I Love You",
  newyear: "Happy New Year",
} as const;
const CLOSING = {
  valentine: "with all my love,",
  anniversary: "with all my love,",
  birthday: "with all my love,",
  love: "with all my love,",
  newyear: "with love,",
} as const;

const photoSchema = z.object({
  src: z.string(), // public/ altına göre yol
  w: z.number(), // 0: video açılırken ölçülür (EXIF yönü dahil)
  h: z.number(),
  caption: z.string(),
});
export const loveSchema = z.object({
  names: z.string(), // "Emma & Jake"
  intro: z.string(), // zarfın üstündeki el yazısı: "For you, my love"
  title: z.string(), // kapak kartı: "Our Love Story"
  since: z.string(), // "Since June 2019" (boş olabilir)
  occasion: z.enum(["valentine", "anniversary", "birthday", "love", "newyear"]),
  headline: z.string(), // boşsa occasion'a göre
  message: z.string(),
  signature: z.string(), // "Jake"
  closing: z.string(), // imzanın üstündeki satır; boşsa occasion'a göre ("with all my love,")
  monogram: z.string(), // mühür ve kartlardaki harfler; boşsa isimlerden ("E & J")
  photos: z.array(photoSchema),
  theme: z.enum(["rouge", "ivory", "noir", "midnight"]),
  musicSrc: z.string(),
  music: z.boolean(),
  musicVolume: z.number().min(0).max(1),
});
export type LoveProps = z.infer<typeof loveSchema>;
export type LovePhoto = z.infer<typeof photoSchema>;

// Örnek fotoğraflar (SamplePhotos.tsx ile üretilir, npm run love:samples).
export const SAMPLE_PHOTOS: LovePhoto[] = [
  { src: "beach", w: 1600, h: 1200, caption: "The summer we met" },
  { src: "city", w: 1200, h: 1600, caption: "Our first date night" },
  { src: "lake", w: 1600, h: 1067, caption: "Sunrise at the lake" },
  { src: "paris", w: 1200, h: 1600, caption: "Paris, finally" },
  { src: "dinner", w: 1400, h: 1400, caption: "Candlelight & you" },
  { src: "snow", w: 1200, h: 1600, caption: "Our first winter" },
  { src: "field", w: 1600, h: 1067, caption: "Golden hour, always" },
  { src: "rain", w: 1200, h: 1600, caption: "Rainy Sundays in" },
  { src: "balloons", w: 1600, h: 1200, caption: "Up, up and away" },
  { src: "desert", w: 1200, h: 1600, caption: "Under a million stars" },
  { src: "coast", w: 1600, h: 1067, caption: "Where you said yes" },
  { src: "sparklers", w: 1200, h: 1600, caption: "To many more" },
].map((p) => ({ ...p, src: `love-story-video/samples/${p.src}.jpg` }));

export const defaultLove: LoveProps = {
  names: "Emma & Jake",
  intro: "For you, my love",
  title: "Our Love Story",
  since: "Since June 2019",
  occasion: "valentine",
  headline: "",
  message: "Every day with you is my favorite adventure.",
  signature: "Jake",
  closing: "",
  monogram: "",
  photos: SAMPLE_PHOTOS,
  theme: "rouge",
  musicSrc: "love-story-video/love-12.wav",
  music: true,
  musicVolume: 0.8,
};

// Yıl özeti: aynı video, yılbaşı metinleri, gece mavisi tema ve finalde havai fişek.
export const YEAR = 2026;
export const defaultYear: LoveProps = {
  ...defaultLove,
  names: "The Miller Family",
  intro: "Our year, in photos",
  title: `Our ${YEAR} in Photos`,
  since: "A year to remember",
  occasion: "newyear",
  headline: `Happy New Year ${YEAR + 1}`,
  message: "Thank you for every laugh, every trip and every ordinary day.",
  signature: "The Millers",
  theme: "midnight",
  photos: SAMPLE_PHOTOS.map((ph, i) => ({
    ...ph,
    caption: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ][i],
  })),
  musicSrc: "love-story-video/year-12.wav",
};

/** Mühür harfleri: "Emma & Jake" -> "E & J", "The Miller Family" -> "M". */
export const monogramFor = (p: Pick<LoveProps, "names" | "monogram">) => {
  if (p.monogram.trim()) return p.monogram.trim();
  const auto = initials(p.names);
  if (auto.includes("&")) return auto;
  const words = p.names.trim().split(/\s+/);
  return (
    words[0]?.toLowerCase() === "the" && words[1] ? words[1][0] : auto
  ).toUpperCase();
};

export const INK_ON_CARD = "#3A2E26";
export const SOFT_ON_CARD = "#8A7A6A";

/** "Emma & Jake" -> ["Emma", "Jake"]; ayrılamazsa tek parça. */
export const splitNames = (names: string) => {
  const parts = names
    .split(/\s*(?:&|\+|\band\b|\bve\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length === 2 ? parts : [names.trim()];
};

/** Uzun başlığı iki dengeli satıra böler. */
export const twoLines = (text: string) => {
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return [text];
  let best = 1;
  let diff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(
      words.slice(0, i).join(" ").length - words.slice(i).join(" ").length,
    );
    if (d < diff) {
      diff = d;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
};

// ---------- Kapak kartı ----------
const CoverCard: React.FC<{ p: LoveProps; write: number }> = ({ p, write }) => {
  const f = useCurrentFrame();
  const names = splitNames(p.names);
  const late = (k: number) => ({
    opacity: ease(f, write + 26 + k * 10, write + 50 + k * 10),
  });
  const nameSize = (s: string) =>
    fitOneLine(s, {
      max: 170,
      min: 70,
      width: CW - 200,
      weight: 400,
      family: SCRIPT,
    });
  const size = Math.min(...names.map(nameSize));
  return (
    <CardShell>
      <div
        style={{
          height: CH - 168,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ opacity: ease(f, write - 30, write) }}>
          <Monogram text={monogramFor(p)} color={INK_ON_CARD} />
        </div>
        <SmallCaps
          size={28}
          color={SOFT_ON_CARD}
          style={{ marginTop: 40, opacity: ease(f, write - 20, write + 10) }}
        >
          {p.title}
        </SmallCaps>
        <Divider
          style={{ marginTop: 22, opacity: ease(f, write - 10, write + 20) }}
        />
        <div style={{ position: "relative", marginTop: 30 }}>
          <WriteOn p={ease(f, write, write + 44, io)}>
            <div
              style={{
                fontFamily: SCRIPT,
                fontSize: size,
                lineHeight: 1.08,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <Foil shine={write + 50}>{names[0]}</Foil>
              {names[1] && (
                <>
                  <span
                    style={{
                      fontFamily: LUXE,
                      fontStyle: "italic",
                      fontSize: size * 0.42,
                      lineHeight: 1,
                      color: SOFT_ON_CARD,
                      margin: `${size * -0.06}px 0 ${size * 0.02}px`,
                    }}
                  >
                    &amp;
                  </span>
                  <Foil shine={write + 58}>{names[1]}</Foil>
                </>
              )}
            </div>
          </WriteOn>
          <Glints
            at={write + 56}
            spots={[
              [-40, 40, 34],
              [CW - 280, size * 1.9, 28],
            ]}
          />
        </div>
        {p.since && (
          <>
            <Divider style={{ ...late(0), marginTop: 34 }} />
            <SmallCaps
              size={26}
              color={SOFT_ON_CARD}
              style={{ ...late(1), marginTop: 18 }}
            >
              {p.since}
            </SmallCaps>
          </>
        )}
      </div>
    </CardShell>
  );
};

// ---------- Final kartı ----------
const FinaleCard: React.FC<{ p: LoveProps; write: number }> = ({
  p,
  write,
}) => {
  const f = useCurrentFrame();
  const head = twoLines(p.headline || OCCASIONS[p.occasion]);
  const headSize = Math.min(
    ...head.map((s) =>
      fitOneLine(s, {
        max: 150,
        min: 64,
        width: CW - 170,
        weight: 400,
        family: SCRIPT,
      }),
    ),
  );
  const sigSize = fitOneLine(p.signature, {
    max: 96,
    min: 48,
    width: CW - 240,
    weight: 400,
    family: SCRIPT,
  });
  const msgSize = p.message.length > 90 ? 36 : p.message.length > 55 ? 40 : 46;
  const late = (k: number) => ({
    opacity: ease(f, write + 36 + k * 12, write + 62 + k * 12),
    transform: `translateY(${(1 - ease(f, write + 36 + k * 12, write + 70 + k * 12)) * 12}px)`,
  });
  return (
    <CardShell>
      <div
        style={{
          height: CH - 168,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Monogram text={monogramFor(p)} color={INK_ON_CARD} />
        <div style={{ position: "relative", marginTop: 34 }}>
          <WriteOn p={ease(f, write, write + 50, io)}>
            <div
              style={{
                fontFamily: SCRIPT,
                fontSize: headSize,
                lineHeight: 1.12,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {head.map((l, i) => (
                <Foil key={i} shine={write + 56 + i * 8}>
                  {l}
                </Foil>
              ))}
            </div>
          </WriteOn>
          <Glints
            at={write + 60}
            spots={[
              [-20, 30, 36],
              [CW - 300, headSize * 1.6, 30],
              [CW / 2 - 80, -10, 22],
            ]}
          />
        </div>
        <Divider style={{ ...late(0), marginTop: 30 }} />
        {p.message && (
          <div
            style={{
              ...late(1),
              marginTop: 26,
              maxWidth: 580,
              fontFamily: LUXE,
              fontStyle: "italic",
              fontWeight: 400,
              fontSize: msgSize,
              lineHeight: 1.3,
              color: INK_ON_CARD,
            }}
          >
            {p.message}
          </div>
        )}
        {p.signature && (
          <>
            <div
              style={{
                ...late(2),
                marginTop: 34,
                fontFamily: LUXE,
                fontStyle: "italic",
                fontSize: 32,
                color: SOFT_ON_CARD,
              }}
            >
              {p.closing || CLOSING[p.occasion]}
            </div>
            <div
              style={{
                ...late(2),
                fontFamily: SCRIPT,
                fontSize: sigSize,
                lineHeight: 1.2,
                color: INK_ON_CARD,
              }}
            >
              {p.signature}
            </div>
          </>
        )}
      </div>
    </CardShell>
  );
};

// ---------- Fotoğraf baskısı ----------
const MAT = 34; // paspartu kenarı
const MAT_BOTTOM = 150; // not yazılan alt pay
const printSize = (ph: LovePhoto) => {
  const a = Math.min(1.42, Math.max(0.72, ph.w / Math.max(1, ph.h)));
  const [pw, phh] =
    a < 1 ? [Math.round(960 * a), 960] : [820, Math.round(820 / a)];
  return { pw, ph: phh, w: pw + MAT * 2, h: phh + MAT + MAT_BOTTOM };
};
const EDGES = new Map<string, string>();
const edgeFor = (w: number, h: number, seed: number) => {
  const k = `${w}x${h}x${seed}`;
  if (!EDGES.has(k)) EDGES.set(k, deckle(w, h, 2, seed));
  return EDGES.get(k)!;
};

const Print: React.FC<{
  photo: LovePhoto;
  i: number;
  start: number;
  depth: number; // üstüne kaç baskı daha düştü (0: en üstte)
  depthK: number; // bir sonraki baskının inişi (0-1): üstüne düşerken yumuşak geçiş
}> = ({ photo, i, start, depth, depthK }) => {
  const frame = useCurrentFrame();
  const f = frame - start;
  if (f < 0) return null;
  const s = printSize(photo);
  const side = i % 2 ? 1 : -1;
  const land = ease(f, 0, T.land, (t) => 1 - (1 - t) ** 3);
  const settle =
    Math.sin(Math.min(1, Math.max(0, (f - T.land) / 14)) * Math.PI) * 0.6;
  const air = 1 - land;
  const rest = {
    x: (rand(i, 72) - 0.5) * 90,
    y: (rand(i, 73) - 0.5) * 70 - 30,
    r: side * (1.5 + rand(i, 71) * 3.5),
  };
  const x = W / 2 - s.w / 2 + rest.x + air * side * 300;
  const y = H / 2 - s.h / 2 + rest.y - air * 1500;
  const r = rest.r + air * side * 16 + settle * side;
  const scale = 1 + 0.1 * air;
  // Banyo: yere değince fazla pozlanmış, soluk hâlden gerçek renklere.
  const dev = ease(f, T.land - 6, T.land + 50, (t) => 1 - (1 - t) ** 2);
  const kb = interpolate(f, [0, T.ph * 2.5], [1.09, 1.0], clamp);
  const pan = interpolate(f, [0, T.ph * 2.5], [side * 14, 0], clamp);
  const d = depth + depthK;
  const fade = 1 - ease(d, 2.4, 3.2);
  if (fade <= 0) return null;
  const caption = photo.caption.trim();
  const capSize = caption
    ? fitOneLine(caption, {
        max: 54,
        min: 30,
        width: s.w - 120,
        weight: 500,
        family: LUXE,
      })
    : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: s.w,
        height: s.h,
        transform: `rotate(${r}deg) scale(${scale})`,
        opacity: fade,
        filter: `drop-shadow(0 ${10 + air * 70}px ${14 + air * 50}px rgba(40,25,15,${0.3 - air * 0.12})) drop-shadow(0 2px 3px rgba(40,25,15,0.18))`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: edgeFor(s.w, s.h, 90 + i),
          background:
            "radial-gradient(130% 100% at 30% 15%, #FFFDF8 0%, #F8F3E9 60%, #F0E9DC 100%)",
          overflow: "hidden",
        }}
      >
        <PaperTexture w={s.w} h={s.h} />
        {/* Fotoğraf */}
        <div
          style={{
            position: "absolute",
            left: MAT,
            top: MAT,
            width: s.pw,
            height: s.ph,
            overflow: "hidden",
            background: "#1A1512",
            boxShadow: "inset 0 0 0 1px rgba(60,40,20,0.25)",
          }}
        >
          <Img
            src={staticFile(photo.src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${kb}) translateX(${pan}px)`,
              filter: `brightness(${1.45 - 0.43 * dev}) saturate(${0.45 + 0.55 * dev}) sepia(${0.32 - 0.24 * dev}) contrast(${0.82 + 0.2 * dev})`,
            }}
          />
          {/* Hafif film vinyeti ve parlaklık */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(30,15,5,0.28) 100%), linear-gradient(115deg, rgba(255,255,255,0.10) 0%, transparent 35%)",
            }}
          />
        </div>
        {/* Altın kılçık çerçeve */}
        <div
          style={{
            position: "absolute",
            left: MAT - 10,
            top: MAT - 10,
            width: s.pw + 20,
            height: s.ph + 20,
            border: "1.2px solid #C9A86699",
          }}
        />
        {caption && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: MAT + s.ph + 22,
              height: MAT_BOTTOM - 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <WriteOn p={ease(f, T.land + 8, T.land + 48, io)}>
              <div
                style={{
                  fontFamily: LUXE,
                  fontStyle: "italic",
                  fontWeight: 500,
                  fontSize: capSize,
                  color: INK_ON_CARD,
                  textShadow: "0 1px 0 rgba(255,255,255,0.9)",
                  whiteSpace: "nowrap",
                }}
              >
                {caption}
              </div>
            </WriteOn>
          </div>
        )}
        <div
          style={{
            position: "absolute",
            right: MAT + 4,
            bottom: 18,
            fontFamily: LUXE,
            fontWeight: 600,
            fontSize: 17,
            letterSpacing: "0.3em",
            color: "#B89A63",
            opacity: 0.8,
          }}
        >
          N° {String(i + 1).padStart(2, "0")}
        </div>
        {/* Üstüne başka baskı düştükçe hafifçe gölgede kalır */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#2A1A10",
            opacity: Math.min(0.22, d * 0.09),
          }}
        />
      </div>
    </div>
  );
};

// ---------- Havai fişek (yılbaşı finali) ----------
// Final kartının üstünde ve altında kalan boşlukta altın havai fişekler. [x, y, kare, boyut]
const BURSTS: [number, number, number, number][] = [
  [300, 250, 34, 1],
  [800, 200, 52, 0.85],
  [540, 330, 74, 1.1],
  [230, 1690, 92, 0.8],
  [850, 1650, 104, 0.95],
  [420, 170, 128, 0.75],
  [700, 1780, 146, 0.85],
  [180, 330, 170, 0.7],
  [900, 320, 188, 0.8],
  [540, 1720, 206, 1],
  [320, 1600, 230, 0.7],
  [760, 240, 248, 0.75],
];
const RAYS = 32;
const Fireworks: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  return (
    <svg
      width={W}
      height={H}
      style={{
        position: "absolute",
        inset: 0,
        filter: "drop-shadow(0 0 6px rgba(255,214,140,0.9))",
      }}
    >
      {BURSTS.map(([cx, cy, at, size], b) => {
        const t = f - at;
        if (t < -14 || t > 70) return null;
        if (t < 0) {
          // yükselen kıvılcım
          const k = (t + 14) / 14;
          return (
            <circle
              key={b}
              cx={cx}
              cy={cy + (1 - k) * 260}
              r={3}
              fill="#FFF1CC"
              opacity={0.9}
            />
          );
        }
        const k = 1 - (1 - Math.min(1, t / 34)) ** 3;
        const R = 215 * size * k;
        const fall = (t / 70) ** 2 * 60;
        const o = 1 - ease(t, 30, 70);
        return (
          <g key={b} opacity={o}>
            {t < 8 && (
              <circle
                cx={cx}
                cy={cy}
                r={40 * size * (1 - t / 8)}
                fill="#FFF4D6"
                opacity={0.7}
              />
            )}
            {Array.from({ length: RAYS }, (_, i) => {
              const a = (i / RAYS) * Math.PI * 2 + rand(b, i) * 0.2;
              const r = R * (0.75 + rand(b, i + 40) * 0.25);
              const x1 = cx + Math.cos(a) * r;
              const y1 = cy + Math.sin(a) * r + fall;
              const x0 = cx + Math.cos(a) * r * 0.72;
              const y0 = cy + Math.sin(a) * r * 0.72 + fall * 0.6;
              const twinkle = t > 34 ? 0.5 + 0.5 * Math.sin(t * 1.3 + i) : 1;
              const xi = cx + Math.cos(a + 0.1) * r * 0.5;
              const yi = cy + Math.sin(a + 0.1) * r * 0.5 + fall * 0.8;
              return (
                <g key={i} opacity={twinkle}>
                  {i % 2 === 0 && (
                    <circle cx={xi} cy={yi} r={2.4 * size} fill="#F6D9A0" />
                  )}
                  <line
                    x1={x0}
                    y1={y0}
                    x2={x1}
                    y2={y1}
                    stroke={i % 3 ? "#E8C97E" : "#FFF0C8"}
                    strokeWidth={3 * size}
                    strokeLinecap="round"
                  />
                  <circle cx={x1} cy={y1} r={3.6 * size} fill="#FFF3D2" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- Sahne ----------
/** Ortak sahne: zarf, kapak kartı, düşen baskılar ve final kartı. Love Story ve düğün videosu kullanır. */
export type StageSpec = {
  theme: LuxeTheme;
  petal: string;
  intro: string; // zarfın üstündeki el yazısı
  names: string;
  mono: string; // mühür harfleri
  title: string; // fotoğraflar sırasında üstteki başlık
  photos: LovePhoto[];
  hold: number; // fotoğraflardan önce kapak kartının beklediği ölçü sayısı
  cover: (write: number) => React.ReactNode;
  finale: (write: number) => React.ReactNode;
  fireworks: boolean;
  quiet?: boolean; // anma videosu: düşen altın kırıntıları yok, yalnızca yapraklar
};
export const StoryStage: React.FC<{ s: StageSpec }> = ({ s: p }) => {
  const f = useCurrentFrame();
  const t = p.theme;
  const n = p.photos.length;
  const start = T.intro + p.hold * T.ph; // ilk baskının düştüğü kare
  const fin = start + n * T.ph;

  // Zarf ve kapak kartı (bebek videosundaki duyuru akışının aynısı)
  const enter = ease(f, 0, 40);
  const flap = ease(f, T.open[0], T.open[1], io);
  const rise = ease(f, T.rise[0], T.rise[1], io);
  const drop = ease(f, T.drop[0], T.drop[1], io);
  const envDy = (1 - enter) * 500 + drop * drop * 1500;
  const envO = enter * (1 - ease(f, T.drop[0] + 14, T.drop[1]));
  const push = 1 + 0.035 * ease(f, 0, T.crack, io) - 0.035 * drop;
  const inside = ENV_Y + 34;
  const out = inside - 640;
  const cardY =
    inside +
    (out - inside) * rise +
    (CARD_FINAL_Y - out) * drop +
    envDy * (1 - rise);
  const envBottom = ENV_Y + EH + envDy;
  const clipB = Math.max(0, cardY + CH - envBottom);
  // Baskılar yığıldıkça kapak kartı hafifçe kenara itilir.
  const coverShift = n ? ease(f, start, start + 60, io) : 0;

  const headO = ease(f, 10, 40) * (1 - ease(f, T.rise[0] - 8, T.rise[0] + 8));
  const introSize = fitOneLine(p.intro, {
    max: 112,
    min: 64,
    width: W - 160,
    weight: 400,
    family: SCRIPT,
  });

  // Hangi baskı en üstte: depth = üstüne düşmüş baskı sayısı, depthK = sonrakinin inişi
  const starts = p.photos.map((_, i) => start + i * T.ph);
  const finY = ease(f, fin, fin + 46, (x) => 1 - (1 - x) ** 3);
  const finSettle = Math.sin(
    Math.min(1, Math.max(0, (f - fin - 46) / 14)) * Math.PI,
  );
  const dim = ease(f, fin - 10, fin + 40);

  const env = (front: boolean) => (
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
        mono={p.mono}
        crack={T.crack}
        front={front}
      />
    </div>
  );

  return (
    <AbsoluteFill>
      <Table t={t} />

      {/* Zarfın üstündeki el yazısı */}
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          top: 360,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: headO,
          transform: `translateY(${(1 - ease(f, 10, 40)) * 20}px)`,
        }}
      >
        <div
          style={{
            fontFamily: SCRIPT,
            fontSize: introSize,
            lineHeight: 1.1,
            color: t.ink,
          }}
        >
          {p.intro}
        </div>
        <SmallCaps size={28} color={t.soft} style={{ marginTop: 22 }}>
          {p.names}
        </SmallCaps>
      </div>

      <AbsoluteFill
        style={{ transform: `scale(${push})`, transformOrigin: "50% 60%" }}
      >
        {envO > 0.001 && env(false)}
      </AbsoluteFill>
      <AbsoluteFill
        style={{ transform: `scale(${push})`, transformOrigin: "50% 60%" }}
      >
        <div
          style={{
            position: "absolute",
            left: CARD_X - coverShift * 40,
            top: cardY + coverShift * 30,
            transform: `rotate(${-1.2 + 1.8 * drop - coverShift * 3.2}deg)`,
            clipPath:
              drop > 0.5 ? "none" : `inset(-100px -100px ${clipB}px -100px)`,
            opacity: n
              ? 1 - ease(f, start + 3 * T.ph, start + 3.6 * T.ph)
              : 1 - ease(f, fin + 30, fin + 46),
          }}
        >
          {p.cover(T.write[0])}
        </div>
        {envO > 0.001 && env(true)}
      </AbsoluteFill>

      {/* Fotoğraf bölümünde üstte isimler */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 128,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: n
            ? ease(f, start - 20, start + 30) *
              (1 - ease(f, fin - 20, fin + 10))
            : 0,
        }}
      >
        <div
          style={{
            fontFamily: LUXE,
            fontStyle: "italic",
            fontSize: 40,
            color: t.soft,
          }}
        >
          {p.title}
        </div>
        <Divider width={220} style={{ marginTop: 10 }} />
        <SmallCaps size={24} color={t.soft} style={{ marginTop: 10 }}>
          {p.names}
        </SmallCaps>
      </div>

      {/* Fotoğraflar */}
      {p.photos.map((ph, i) => {
        const landed = starts.filter((s, j) => j > i && f >= s + T.land).length;
        const next = starts[i + 1 + landed];
        const k = next !== undefined ? ease(f, next, next + T.land) : 0;
        return (
          <Print
            key={i}
            photo={ph}
            i={i}
            start={starts[i]}
            depth={landed}
            depthK={k}
          />
        );
      })}

      {/* Final */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(80% 60% at 50% 50%, rgba(20,10,5,0.0) 0%, rgba(20,10,5,${t.dark ? 0.55 : 0.35}) 100%)`,
          opacity: dim,
        }}
      />
      {p.fireworks && <Fireworks start={fin + 30} />}
      {f >= fin && (
        <div
          style={{
            position: "absolute",
            left: CARD_X,
            top: CARD_FINAL_Y + (1 - finY) * -1700,
            transform: `rotate(${-0.8 - (1 - finY) * 9 + finSettle * 0.5}deg) scale(${1 + (1 - finY) * 0.08})`,
          }}
        >
          {p.finale(fin + 40)}
        </div>
      )}

      <Light dark={t.dark} />
      <Drift start={T.write[0] - 6} petal={p.petal} onlyPetals={p.quiet} />
      <Drift start={fin + 34} petal={p.petal} onlyPetals={p.quiet} />
    </AbsoluteFill>
  );
};

const Stage: React.FC<{ p: LoveProps }> = ({ p }) => (
  <StoryStage
    s={{
      theme: LOVE_THEMES[p.theme],
      petal: PETAL[p.theme],
      intro: p.intro,
      names: p.names,
      mono: monogramFor(p),
      title: p.title,
      photos: p.photos,
      hold: 0,
      cover: (write) => <CoverCard p={p} write={write} />,
      finale: (write) => <FinaleCard p={p} write={write} />,
      fireworks: p.occasion === "newyear",
    }}
  />
);

export const LoveStoryVideo: React.FC<LoveProps> = (p) => {
  const ready = useFontsReady(luxeFontsLoaded);
  const total = durationFor(p.photos.length);
  return (
    <AbsoluteFill style={{ background: LOVE_THEMES[p.theme].bg }}>
      {ready && <Stage p={p} />}
      <LuxeFilters />
      {p.music && p.musicSrc && (
        <Audio
          src={staticFile(p.musicSrc)}
          volume={(fr) =>
            p.musicVolume *
            interpolate(fr, [0, 4, total - 60, total - 2], [0, 1, 1, 0], clamp)
          }
        />
      )}
    </AbsoluteFill>
  );
};

/** Boyutu bilinmeyen fotoğrafları tarayıcıda yükleyip ölçer (telefon fotoğraflarının EXIF yönü dahil). */
export const measure = (ph: LovePhoto) =>
  ph.w > 0 && ph.h > 0
    ? Promise.resolve(ph)
    : new Promise<LovePhoto>((resolve, reject) => {
        const img = new Image();
        img.onload = () =>
          resolve({ ...ph, w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => reject(new Error(`Fotoğraf açılamadı: ${ph.src}`));
        img.src = staticFile(ph.src);
      });

const calculateMetadata: CalculateMetadataFunction<LoveProps> = async ({
  props,
}) => ({
  durationInFrames: durationFor(props.photos.length),
  props: { ...props, photos: await Promise.all(props.photos.map(measure)) },
});

export const LoveComposition = () => (
  <Folder name="Love-Story">
    <Composition
      id="LoveStory"
      component={LoveStoryVideo}
      durationInFrames={durationFor(12)}
      fps={FPS}
      width={W}
      height={H}
      schema={loveSchema}
      defaultProps={defaultLove}
      calculateMetadata={calculateMetadata}
    />
    <Composition
      id="YearInPhotos"
      component={LoveStoryVideo}
      durationInFrames={durationFor(12)}
      fps={FPS}
      width={W}
      height={H}
      schema={loveSchema}
      defaultProps={defaultYear}
      calculateMetadata={calculateMetadata}
    />
  </Folder>
);
