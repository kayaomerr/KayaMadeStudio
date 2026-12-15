// Yaş dönümü doğum günü videosu ("This Is Your Life"): 30, 40, 50, 60... yaş için fotoğraflarla hayat hikâyesi.
// Dikey 1080x1920, Love Story ile aynı sahne (StoryStage):
//   1. Keten masada mühürlü zarf, mühürde yaş ("60"); mühür kırılır, kapak kartı çıkar:
//      "Celebrating", altın varakla büyük yaş rakamı, "years of", isim el yazısıyla, "1966 — 2026".
//   2. Kart bir ölçü bekler, sonra fotoğraflar çocukluktan bugüne baskı olarak düşer, altına notu yazılır.
//   3. Final kartı: "Happy 60th Birthday", mesaj ve imza. Müzikte finalde "Happy Birthday" melodisi çalar;
//      melodi sığsın diye video sonunda TAIL kadar uzar.
// Süre: INTRO + (HOLD + fotoğraf sayısı) * PH + FIN + TAIL. Müzik: love-story-video/music.mjs --hold=1 --birthday.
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
  Glints,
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

/** Kapak kartı (büyük yaş rakamı) okunsun diye fotoğraflardan önce 1 ölçü bekleme. */
export const HOLD = 1;
/** "Happy Birthday" melodisi finalde sığsın diye eklenen süre (3 sn). music.mjs --birthday ile aynı. */
export const TAIL = 90;
export const birthdayDuration = (n: number) => durationFor(n, HOLD) + TAIL;

export const BIRTHDAY_THEMES: Record<
  "ivory" | "blush" | "sage" | "noir" | "midnight",
  LuxeTheme
> = {
  ivory: LOVE_THEMES.ivory,
  blush: BABY_THEMES.blush,
  sage: BABY_THEMES.sage,
  noir: LOVE_THEMES.noir,
  midnight: LOVE_THEMES.midnight,
};
const PETAL = {
  ivory: "#EFE4D6",
  blush: "#E3B7B3",
  sage: "#E9EDE2",
  noir: "#D9BC7A",
  midnight: "#D9BC7A",
} as const;

const photoSchema = z.object({
  src: z.string(),
  w: z.number(),
  h: z.number(),
  caption: z.string(),
});
export const birthdaySchema = z.object({
  name: z.string(), // "Margaret"
  age: z.number().int().min(1).max(120), // 60
  intro: z.string(), // zarfın üstündeki el yazısı
  since: z.string(), // kapak kartının altı: "1966 — 2026" (boş olabilir)
  title: z.string(), // fotoğraflar sırasında üstte, ismin üstünde; boşsa "Celebrating 60 Years"
  headline: z.string(), // final kartı başlığı; boşsa "Happy 60th Birthday"
  message: z.string(),
  closing: z.string(), // imzanın üstündeki satır ("with love,")
  signature: z.string(), // "Your family"
  photos: z.array(photoSchema),
  theme: z.enum(["ivory", "blush", "sage", "noir", "midnight"]),
  musicSrc: z.string(),
  music: z.boolean(),
  musicVolume: z.number().min(0).max(1),
});
export type BirthdayProps = z.infer<typeof birthdaySchema>;

/** 1 -> 1st, 22 -> 22nd, 13 -> 13th */
export const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
};
export const titleFor = (p: Pick<BirthdayProps, "title" | "age" | "name">) =>
  p.title.trim() || `Celebrating ${p.age} Years`;
export const headlineFor = (p: Pick<BirthdayProps, "headline" | "age">) =>
  p.headline.trim() || `Happy ${ordinal(p.age)} Birthday`;

// Örnek: çocukluktan bugüne, on yıllar halinde.
const LIFE: [string, string][] = [
  ["beach", "1966 · Hello, world"],
  ["field", "Summers on the farm"],
  ["city", "The city years"],
  ["coast", "The day you said yes"],
  ["snow", "Christmas, all of us"],
  ["paris", "Paris, at last"],
  ["dinner", "Sunday dinners"],
  ["sparklers", "Still the life of the party"],
];
export const LIFE_PHOTOS = LIFE.map(([scene, caption]) => ({
  ...SAMPLE_PHOTOS.find((ph) => ph.src.endsWith(`/${scene}.jpg`))!,
  caption,
}));

export const defaultBirthday: BirthdayProps = {
  name: "Margaret",
  age: 60,
  intro: "A little celebration of you",
  since: "1966 — 2026",
  title: "",
  headline: "",
  message: "Sixty years of laughter, kindness and love. Here's to many more.",
  closing: "with all our love,",
  signature: "Your family",
  photos: LIFE_PHOTOS,
  theme: "noir",
  musicSrc: "milestone-birthday-video/birthday-8.wav",
  music: true,
  musicVolume: 0.8,
};

const late = (f: number, at: number, k: number) => ({
  opacity: ease(f, at + k * 12, at + 28 + k * 12),
  transform: `translateY(${(1 - ease(f, at + k * 12, at + 34 + k * 12)) * 10}px)`,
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

// ---------- Kapak kartı ----------
const CoverCard: React.FC<{ p: BirthdayProps; write: number }> = ({
  p,
  write,
}) => {
  const f = useCurrentFrame();
  const age = String(p.age);
  const ageSize = age.length > 2 ? 290 : 390;
  const name = p.name.trim();
  const nameSize = fitOneLine(name, {
    max: 140,
    min: 60,
    width: CW - 200,
    weight: 400,
    family: SCRIPT,
  });
  const nameAt = write + 40;
  return (
    <CardShell>
      <Column>
        <SmallCaps
          size={28}
          color={SOFT_ON_CARD}
          style={{ opacity: ease(f, write - 30, write) }}
        >
          Celebrating
        </SmallCaps>
        <Divider
          style={{ marginTop: 18, opacity: ease(f, write - 20, write + 10) }}
        />
        <div style={{ position: "relative", marginTop: 6 }}>
          <WriteOn p={ease(f, write, write + 36, io)}>
            <div
              style={{
                fontFamily: LUXE,
                fontWeight: 300,
                fontSize: ageSize,
                lineHeight: 0.92,
                letterSpacing: "-0.02em",
                fontVariantNumeric: "lining-nums",
              }}
            >
              <Foil shine={write + 40}>{age}</Foil>
            </div>
          </WriteOn>
          <Glints
            at={write + 44}
            spots={[
              [20, 50, 38],
              [CW - 380, ageSize * 0.78, 30],
            ]}
          />
        </div>
        <div
          style={{
            ...late(f, write + 24, 0),
            fontFamily: LUXE,
            fontStyle: "italic",
            fontSize: 40,
            color: SOFT_ON_CARD,
            marginTop: 2,
          }}
        >
          years of
        </div>
        <div style={{ position: "relative", marginTop: 8 }}>
          <WriteOn p={ease(f, nameAt, nameAt + 40, io)}>
            <div
              style={{
                fontFamily: SCRIPT,
                fontSize: nameSize,
                lineHeight: 1.1,
              }}
            >
              <Foil shine={nameAt + 46}>{name}</Foil>
            </div>
          </WriteOn>
        </div>
        {p.since && (
          <>
            <Divider style={{ ...late(f, nameAt + 30, 0), marginTop: 26 }} />
            <SmallCaps
              size={Math.min(26, Math.floor(620 / (p.since.length * 0.87)))}
              color={SOFT_ON_CARD}
              style={{
                ...late(f, nameAt + 30, 1),
                marginTop: 16,
                whiteSpace: "nowrap",
              }}
            >
              {p.since}
            </SmallCaps>
          </>
        )}
      </Column>
    </CardShell>
  );
};

// ---------- Final kartı ----------
const FinaleCard: React.FC<{ p: BirthdayProps; write: number }> = ({
  p,
  write,
}) => {
  const f = useCurrentFrame();
  const head = twoLines(headlineFor(p));
  const headSize = Math.min(
    ...head.map((s) =>
      fitOneLine(s, {
        max: 140,
        min: 60,
        width: CW - 170,
        weight: 400,
        family: SCRIPT,
      }),
    ),
  );
  const sigSize = fitOneLine(p.signature, {
    max: 92,
    min: 44,
    width: CW - 240,
    weight: 400,
    family: SCRIPT,
  });
  const msgSize = p.message.length > 90 ? 36 : p.message.length > 55 ? 40 : 46;
  const after = write + 36;
  return (
    <CardShell>
      <Column>
        <div
          style={{
            width: 104,
            height: 104,
            borderRadius: "50%",
            border: "1.5px solid #C9A866",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: LUXE,
            fontWeight: 400,
            fontSize: String(p.age).length > 2 ? 40 : 50,
            color: INK_ON_CARD,
            fontVariantNumeric: "lining-nums",
          }}
        >
          {p.age}
        </div>
        <div style={{ position: "relative", marginTop: 30 }}>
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

export const BirthdayVideo: React.FC<BirthdayProps> = (p) => {
  const ready = useFontsReady(luxeFontsLoaded);
  const total = birthdayDuration(p.photos.length);
  return (
    <AbsoluteFill style={{ background: BIRTHDAY_THEMES[p.theme].bg }}>
      {ready && (
        <StoryStage
          s={{
            theme: BIRTHDAY_THEMES[p.theme],
            petal: PETAL[p.theme],
            intro: p.intro,
            names: p.name,
            mono: String(p.age),
            title: titleFor(p),
            photos: p.photos,
            hold: HOLD,
            cover: (write) => <CoverCard p={p} write={write} />,
            finale: (write) => <FinaleCard p={p} write={write} />,
            fireworks: false,
          }}
        />
      )}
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

const calculateMetadata: CalculateMetadataFunction<BirthdayProps> = async ({
  props,
}) => ({
  durationInFrames: birthdayDuration(props.photos.length),
  props: { ...props, photos: await Promise.all(props.photos.map(measure)) },
});

export const BirthdayComposition = () => (
  <Folder name="Milestone-Birthday">
    <Composition
      id="MilestoneBirthday"
      component={BirthdayVideo}
      durationInFrames={birthdayDuration(8)}
      fps={FPS}
      width={W}
      height={H}
      schema={birthdaySchema}
      defaultProps={defaultBirthday}
      calculateMetadata={calculateMetadata}
    />
  </Folder>
);
