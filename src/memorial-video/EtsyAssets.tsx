// Anma videosu Etsy ilanı: görseller (2000x1500) ve önizleme videosu (1440x1080, sessiz).
// Kapak, hayat hikâyesi (notlu baskılar), kart yakın planı, temalar, nasıl çalışır. Dil sakin ve saygılı.
// Kapakta önemli her şey ortadaki kare alanda (x 250–1750): Etsy küçük resmi kareye kırpar.
import React from "react";
import { AbsoluteFill, Composition, Folder } from "remotion";
import {
  Brand,
  C,
  Center,
  Em,
  Eyebrow,
  Headline,
  Note,
  Paper,
  Pill,
  Pointer,
} from "../lib/brand";
import { SANS, SERIF } from "../theme";
import { T } from "../love-story-video/LoveStoryVideo";
import {
  Clip,
  HowItWorks,
  Phone,
  Preview,
  previewLength,
} from "../love-story-video/EtsyAssets";
import {
  defaultMemorial,
  HOLD,
  MAX_PHOTOS,
  MemorialProps,
  MemorialVideo,
  memorialDuration,
} from "./MemorialVideo";

const W = 2000;
const H = 1500;
const p0 = defaultMemorial;
const start = T.intro + HOLD * T.ph; // ilk baskı
const fin = start + p0.photos.length * T.ph;
/** i. baskı inmiş ve notu yazılmış. */
const print = (i: number) => start + i * T.ph + 92;
const AT = { card: start - 30, finale: fin + 160 };
const video = (p: MemorialProps) => <MemorialVideo {...p} music={false} />;

// ---------- Kapak ----------
// Kapakta üç tema: açık gri kart, fildişi baskı, koyu final (küçük resimde kontrast için).
const COVER: [MemorialProps, number][] = [
  [{ ...p0, theme: "dove" }, AT.card],
  [p0, print(0)],
  [{ ...p0, theme: "noir" }, AT.finale],
];
const MemorialCover = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>
        Funeral · memorial service · celebration of life
      </Eyebrow>
      <Headline size={112} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        In Loving <Em>Memory</Em> Video
      </Headline>
      <Pill style={{ marginTop: 34 }}>Personalized with your photos · MP4</Pill>
    </Center>
    {COVER.map(([p, fr], i) => (
      <Phone
        key={i}
        width={400}
        video={video(p)}
        frame={fr}
        rotate={[-4, 0, 4][i]}
        style={{
          left: [330, 800, 1270][i],
          top: 600 + (i === 1 ? -30 : 20),
          zIndex: i === 1 ? 1 : 0,
        }}
      />
    ))}
    <Note size={50} rotate={-4} style={{ left: 1440, top: 1380 }}>
      play it at the service
    </Note>
  </AbsoluteFill>
);

// ---------- Hayat hikâyesi ----------
const MemorialStory = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={210}>
      <Eyebrow>A life well lived</Eyebrow>
      <Headline size={96} style={{ marginTop: 20 }}>
        Their life, <Em>photo by photo</Em>
      </Headline>
    </Center>
    {[0, 2, 7].map((k, i) => (
      <Phone
        key={k}
        width={380}
        video={video(p0)}
        frame={print(k)}
        rotate={[-3, 0, 3][i]}
        style={{ left: [360, 810, 1260][i], top: 500 + (i === 1 ? -20 : 20) }}
      />
    ))}
    <Note
      size={44}
      rotate={-2}
      style={{ left: 0, right: 0, top: 1300, textAlign: "center" }}
    >
      up to {MAX_PHOTOS} photos, each with your own caption
    </Note>
  </AbsoluteFill>
);

// ---------- Kart yakın planı ----------
const MemorialDetails = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={210}>
      <Eyebrow>Made only for them</Eyebrow>
      <Headline size={96} style={{ marginTop: 20 }}>
        Every word is <Em>yours</Em>
      </Headline>
    </Center>
    <Phone
      width={460}
      video={video(p0)}
      frame={AT.card}
      rotate={-3}
      style={{ left: 470, top: 470 }}
    />
    <Phone
      width={460}
      video={video(p0)}
      frame={AT.finale}
      rotate={3}
      style={{ left: 1070, top: 470 }}
    />
    <Note size={44} rotate={-3} style={{ left: 110, top: 600, width: 330 }}>
      their name in gold foil
    </Note>
    <Pointer from={[330, 660]} to={[620, 800]} bend={-30} />
    <Note size={44} rotate={-3} style={{ left: 110, top: 1060, width: 330 }}>
      their dates & a few words about them
    </Note>
    <Pointer from={[380, 1060]} to={[640, 1010]} bend={30} />
    <Note size={44} rotate={3} style={{ left: 1560, top: 640, width: 420 }}>
      your own closing words
    </Note>
    <Pointer from={[1640, 700]} to={[1440, 800]} bend={-40} />
    <Note size={44} rotate={3} style={{ left: 1600, top: 1120, width: 340 }}>
      your message & signature
    </Note>
    <Pointer from={[1620, 1130]} to={[1430, 1050]} bend={40} />
  </AbsoluteFill>
);

// ---------- Temalar ----------
const VARIANTS: [MemorialProps, string][] = (
  [
    ["ivory", "Margaret Ellis", "1948 — 2026"],
    ["dove", "Robert Anderson", "1941 — 2026"],
    ["sage", "Linda Carter", "1955 — 2026"],
    ["noir", "James Walker", "1938 — 2026"],
    ["midnight", "Helen Brooks", "1946 — 2026"],
  ] as const
).map(([theme, name, dates]) => [
  { ...p0, theme, name, dates },
  theme[0].toUpperCase() + theme.slice(1),
]);
const MemorialThemes = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>Gentle, timeless styles</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Five <Em>gentle</Em> themes
      </Headline>
    </Center>
    {VARIANTS.map(([p, label], i) => (
      <React.Fragment key={label}>
        <Phone
          width={300}
          video={video(p)}
          frame={AT.card}
          rotate={[-3, 1.5, -1, 2, -2][i]}
          style={{ left: 175 + i * 340, top: 520 }}
        />
        <div
          style={{
            position: "absolute",
            left: 175 + i * 340,
            width: 300,
            top: 1120,
            textAlign: "center",
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: 48,
            color: C.ink,
          }}
        >
          {label}
        </div>
      </React.Fragment>
    ))}
    <Note
      size={44}
      rotate={-2}
      style={{ left: 0, right: 0, top: 1270, textAlign: "center" }}
    >
      for the service, or to share with family far away
    </Note>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1370,
        textAlign: "center",
        fontFamily: SANS,
        fontSize: 24,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: C.soft,
      }}
    >
      Ivory · Dove · Sage · Noir · Midnight
    </div>
  </AbsoluteFill>
);

// ---------- Nasıl çalışır ----------
const MemorialHowItWorks = () => (
  <HowItWorks
    steps={[
      [
        "Order & personalize",
        "Fill in their name, dates, a few words about them, your message and a theme.",
      ],
      [
        "Send your photos",
        `Up to ${MAX_PHOTOS} photos, oldest to newest, each with a short caption. Etsy messages or a Drive / iCloud link.`,
      ],
      [
        "Receive your video",
        "Your MP4 arrives in 2 business days. Play it at the service or share it with family.",
      ],
    ]}
    note="Vertical 1080×1920 HD MP4 with gentle piano music"
  />
);

// ---------- Önizleme ----------
const CLIPS: Clip[] = [
  [50, 40],
  [84, 90],
  [216, 120],
  [start + T.ph, 65],
  [fin + 20, 90],
];
const MemorialPreview = () => (
  <Preview
    video={video(p0)}
    clips={CLIPS}
    eyebrow="Memorial video"
    title={
      <>
        A life,
        <br />
        <Em>remembered</Em>
      </>
    }
    features={[
      "Their name in gold foil",
      "Dates & a few words about them",
      "Your photos & captions",
      "Gentle piano music",
    ]}
    end={
      <>
        Remember them <Em>beautifully</Em>.
      </>
    }
  />
);

// Freeze edilen kare kompozisyon süresinin içinde olmalı, yoksa 0. kareye düşer.
const still = {
  width: W,
  height: H,
  fps: 30,
  durationInFrames: memorialDuration(p0.photos.length),
};
export const MemorialEtsyComposition = () => (
  <Folder name="Etsy-Memorial">
    <Composition
      id="MemorialEtsyPreview"
      component={MemorialPreview}
      durationInFrames={previewLength(CLIPS)}
      fps={30}
      width={1440}
      height={1080}
    />
    <Composition id="MemorialEtsyCover" component={MemorialCover} {...still} />
    <Composition id="MemorialEtsyStory" component={MemorialStory} {...still} />
    <Composition
      id="MemorialEtsyDetails"
      component={MemorialDetails}
      {...still}
    />
    <Composition
      id="MemorialEtsyThemes"
      component={MemorialThemes}
      {...still}
    />
    <Composition
      id="MemorialEtsyHowItWorks"
      component={MemorialHowItWorks}
      {...still}
    />
  </Folder>
);
