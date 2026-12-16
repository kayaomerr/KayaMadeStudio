// Anma videosu ("In Loving Memory"): cenaze, anma töreni ya da yıl dönümü için fotoğraflarla hayat hikâyesi.
// Dikey 1080x1920, Love Story ile aynı sahne (StoryStage), daha sakin:
//   1. Keten masada mühürlü zarf, mühürde baş harf; mühür kırılır, kapak kartı çıkar:
//      "In loving memory of", isim altın varakla el yazısı, "1948 — 2026", isteğe bağlı bir satır
//      ("Beloved mother, grandmother & friend").
//   2. Kart iki ölçü bekler, sonra fotoğraflar baskı olarak düşer, altına notu yazılır.
//   3. Final kartı: "Forever in our hearts", mesaj ve imza.
// Süre: INTRO + (HOLD + fotoğraf sayısı) * PH + FIN. Müzik: love-story-video/music.mjs --hold=2 --memorial.
import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  Folder,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { z } from "zod";
import { fitOneLine, useFontsReady } from "../lib/fitText";
import { LUXE, luxeFontsLoaded, SCRIPT } from "../theme";
import {
  CardShell,
  CH,
  clamp,
  CW,
  Divider,
  ease,
  Foil,
  H,
  io,
  LuxeFilters,
  LuxeTheme,
  SmallCaps,
  THEMES as BABY_THEMES,
  W,
  WriteOn,
} from "../baby-announcement-video/LuxeVideo";
import {
  durationFor,
  FPS,
  INK_ON_CARD,
  LOVE_THEMES,
  measure,
  SAMPLE_PHOTOS,
  SOFT_ON_CARD,
  StoryStage,
  twoLines,
} from "../love-story-video/LoveStoryVideo";

/** Kapak kartında daha çok satır var: fotoğraflardan önce 2 ölçü (7 sn) bekleme. */
export const HOLD = 2;
export const MAX_PHOTOS = 25;
export const memorialDuration = (n: number) => durationFor(n, HOLD);

export const MEMORIAL_THEMES: Record<
  "ivory" | "dove" | "sage" | "noir" | "midnight",
  LuxeTheme
> = {
  ivory: LOVE_THEMES.ivory,
  // Güvercin grisi keten, gümüş mühür.
  dove: {
    bg: "#DCDDDA",
    bg2: "#BEC1BF",
    ink: "#2F3337",
    soft: "#6C7277",
    seal: ["#CDD0D3", "#8F949A", "#5A5F66"],
    liner: "#3F4751",
    sprig: "#8D969A",
    dark: false,
  },
  sage: BABY_THEMES.sage,
  noir: LOVE_THEMES.noir,
  midnight: LOVE_THEMES.midnight,
};
const PETAL = {
  ivory: "#F3EDE4",
  dove: "#F4F4F2",
  sage: "#EEF1EA",
  noir: "#E9E2D6",
  midnight: "#E9E2D6",
} as const;

const photoSchema = z.object({
  src: z.string(),
  w: z.number(),
  h: z.number(),
  caption: z.string(),
});
export const memorialSchema = z.object({
  name: z.string(), // "Margaret Ellis"
  dates: z.string(), // "1948 — 2026" (boş olabilir)
  tribute: z.string(), // kapakta isteğe bağlı satır: "Beloved mother, grandmother & friend"
  intro: z.string(), // zarfın üstündeki el yazısı
  title: z.string(), // fotoğraflar sırasında üstte; boşsa "In Loving Memory"
  headline: z.string(), // final kartı başlığı; boşsa "Forever in our hearts"
  message: z.string(),
  closing: z.string(), // imzanın üstündeki satır ("with love,")
  signature: z.string(), // "Your family"
  photos: z.array(photoSchema),
  theme: z.enum(["ivory", "dove", "sage", "noir", "midnight"]),
  musicSrc: z.string(),
  music: z.boolean(),
  musicVolume: z.number().min(0).max(1),
});
export type MemorialProps = z.infer<typeof memorialSchema>;

export const titleFor = (p: Pick<MemorialProps, "title">) =>
  p.title.trim() || "In Loving Memory";
export const headlineFor = (p: Pick<MemorialProps, "headline">) =>
  p.headline.trim() || "Forever in our hearts";
/** Mühürde ilk adın baş harfi. */
export const sealFor = (name: string) =>
  (name.trim()[0] ?? "").toUpperCase();

// Örnek: bir hayatın on yılları.
const LIFE: [string, string][] = [
  ["beach", "1948 · The early years"],
  ["field", "Summers on the farm"],
  ["coast", "The day she said yes"],
  ["city", "Their first home"],
  ["snow", "Christmas, all of us"],
  ["paris", "Paris, at last"],
  ["dinner", "Sunday dinners"],
  ["balloons", "Always up for an adventure"],
];
export const LIFE_PHOTOS = LIFE.map(([scene, caption]) => ({
  ...SAMPLE_PHOTOS.find((ph) => ph.src.endsWith(`/${scene}.jpg`))!,
  caption,
}));

export const defaultMemorial: MemorialProps = {
  name: "Margaret Ellis",
  dates: "1948 — 2026",
  tribute: "Beloved mother, grandmother & friend",
  intro: "Celebrating a beautiful life",
  title: "",
  headline: "",
  message: "Your kindness, your laughter and your love live on in all of us.",
  closing: "with love always,",
  signature: "Your family",
  photos: LIFE_PHOTOS,
  theme: "ivory",
  musicSrc: "memorial-video/memorial-8.wav",
  music: true,
  musicVolume: 0.8,
};

const late = (f: number, at: number, k: number) => ({
  opacity: ease(f, at + k * 14, at + 34 + k * 14),
  transform: `translateY(${(1 - ease(f, at + k * 14, at + 40 + k * 14)) * 8}px)`,
});

const Column: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      height: CH - 168,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
    }}
  >
    {children}
  </div>
);

/** Küçük yaprak dalı: kartın üstünde süs. */
const Sprig: React.FC<{ color: string; style?: React.CSSProperties }> = ({
  color,
  style,
}) => (
  <svg width={150} height={40} viewBox="-75 -20 150 40" style={style}>
    <path d="M-64 6 Q0 -8 64 6" stroke={color} strokeWidth={1.4} fill="none" />
    {[-48, -30, -12, 12, 30, 48].map((x, i) => {
      const y = 6 - 14 * (1 - (x / 64) ** 2) * 0.5;
      const up = i % 2 === 0;
      return (
        <ellipse
          key={x}
          cx={x}
          cy={y + (up ? -6 : 6)}
          rx={7}
          ry={3.2}
          fill={color}
          opacity={0.85}
          transform={`rotate(${up ? -30 : 30} ${x} ${y + (up ? -6 : 6)})`}
        />
      );
    })}
  </svg>
);

// ---------- Kapak kartı ----------
const CoverCard: React.FC<{ p: MemorialProps; write: number }> = ({
  p,
  write,
}) => {
  const f = useCurrentFrame();
  const lines = twoLines(p.name.trim());
  const nameSize = Math.min(
    ...lines.map((s) =>
      fitOneLine(s, {
        max: 132,
        min: 60,
        width: CW - 200,
        weight: 400,
        family: SCRIPT,
      }),
    ),
  );
  const nameAt = write;
  const after = write + 56;
  const tribute = p.tribute.trim();
  const dates = p.dates.trim();
  const dateSize = fitOneLine(dates || "-", {
    max: 64,
    min: 30,
    width: CW - 190,
    weight: 300,
    family: LUXE,
  });
  return (
    <CardShell>
      <Column>
        <div style={{ opacity: ease(f, write - 40, write - 10) }}>
          <Sprig color="#B79A62" />
        </div>
        <SmallCaps
          size={26}
          color={SOFT_ON_CARD}
          style={{ opacity: ease(f, write - 30, write), marginTop: 18 }}
        >
          In loving memory of
        </SmallCaps>
        <div style={{ position: "relative", marginTop: 26 }}>
          <WriteOn p={ease(f, nameAt, nameAt + 56, io)}>
            <div
              style={{
                fontFamily: SCRIPT,
                fontSize: nameSize,
                lineHeight: 1.12,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {lines.map((l, i) => (
                <Foil key={i} shine={nameAt + 62 + i * 10}>
                  {l}
                </Foil>
              ))}
            </div>
          </WriteOn>
        </div>
        {dates && (
          <div
            style={{
              ...late(f, after, 0),
              marginTop: 28,
              fontFamily: LUXE,
              fontWeight: 300,
              fontSize: dateSize,
              letterSpacing: "0.04em",
              color: INK_ON_CARD,
              fontVariantNumeric: "lining-nums",
              whiteSpace: "nowrap",
            }}
          >
            {dates}
          </div>
        )}
        {tribute && (
          <>
            <Divider style={{ ...late(f, after, 1), marginTop: 28 }} />
            <div
              style={{
                ...late(f, after, 2),
                marginTop: 20,
                maxWidth: 560,
                fontFamily: LUXE,
                fontStyle: "italic",
                fontSize: tribute.length > 44 ? 34 : 38,
                lineHeight: 1.3,
                color: SOFT_ON_CARD,
              }}
            >
              {tribute}
            </div>
          </>
        )}
      </Column>
    </CardShell>
  );
};

// ---------- Final kartı ----------
const FinaleCard: React.FC<{ p: MemorialProps; write: number }> = ({
  p,
  write,
}) => {
  const f = useCurrentFrame();
  const head = twoLines(headlineFor(p));
  const headSize = Math.min(
    ...head.map((s) =>
      fitOneLine(s, {
        max: 124,
        min: 56,
        width: CW - 170,
        weight: 400,
        family: SCRIPT,
      }),
    ),
  );
  const sigSize = fitOneLine(p.signature, {
    max: 88,
    min: 44,
    width: CW - 240,
    weight: 400,
    family: SCRIPT,
  });
  const msgSize = p.message.length > 90 ? 36 : p.message.length > 55 ? 40 : 46;
  const after = write + 50;
  return (
    <CardShell>
      <Column>
        <Sprig color="#B79A62" />
        <div style={{ position: "relative", marginTop: 26 }}>
          <WriteOn p={ease(f, write, write + 60, io)}>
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
                <Foil key={i} shine={write + 66 + i * 10}>
                  {l}
                </Foil>
              ))}
            </div>
          </WriteOn>
        </div>
        <Divider style={{ ...late(f, after, 0), marginTop: 30 }} />
        {p.message && (
          <div
            style={{
              ...late(f, after, 1),
              marginTop: 26,
              maxWidth: 600,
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
                ...late(f, after, 2),
                marginTop: 34,
                fontFamily: LUXE,
                fontStyle: "italic",
                fontSize: 32,
                color: SOFT_ON_CARD,
              }}
            >
              {p.closing}
            </div>
            <div
              style={{
                ...late(f, after, 2),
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
      </Column>
    </CardShell>
  );
};

export const MemorialVideo: React.FC<MemorialProps> = (p) => {
  const ready = useFontsReady(luxeFontsLoaded);
  const total = memorialDuration(p.photos.length);
  return (
    <AbsoluteFill style={{ background: MEMORIAL_THEMES[p.theme].bg }}>
      {ready && (
        <StoryStage
          s={{
            theme: MEMORIAL_THEMES[p.theme],
            petal: PETAL[p.theme],
            intro: p.intro,
            names: p.name,
            mono: sealFor(p.name),
            title: titleFor(p),
            photos: p.photos,
            hold: HOLD,
            cover: (write) => <CoverCard p={p} write={write} />,
            finale: (write) => <FinaleCard p={p} write={write} />,
            fireworks: false,
            quiet: true,
          }}
        />
      )}
      <LuxeFilters />
      {p.music && p.musicSrc && (
        <Audio
          src={staticFile(p.musicSrc)}
          volume={(fr) =>
            p.musicVolume *
            interpolate(fr, [0, 4, total - 90, total - 2], [0, 1, 1, 0], clamp)
          }
        />
      )}
    </AbsoluteFill>
  );
};

const calculateMetadata: CalculateMetadataFunction<MemorialProps> = async ({
  props,
}) => ({
  durationInFrames: memorialDuration(props.photos.length),
  props: { ...props, photos: await Promise.all(props.photos.map(measure)) },
});

export const MemorialComposition = () => (
  <Folder name="Memorial">
    <Composition
      id="MemorialVideo"
      component={MemorialVideo}
      durationInFrames={memorialDuration(8)}
      fps={FPS}
      width={W}
      height={H}
      schema={memorialSchema}
      defaultProps={defaultMemorial}
      calculateMetadata={calculateMetadata}
    />
  </Folder>
);
