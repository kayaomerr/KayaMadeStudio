// Yaş dönümü doğum günü videosu Etsy ilanı: görseller (2000x1500) ve önizleme videosu (1440x1080, sessiz).
// Kapak, hayat hikâyesi (notlu baskılar), kart yakın planı, temalar (her biri farklı yaş), nasıl çalışır.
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
  BirthdayProps,
  BirthdayVideo,
  birthdayDuration,
  defaultBirthday,
  HOLD,
} from "./BirthdayVideo";

const W = 2000;
const H = 1500;
const p0 = defaultBirthday;
const start = T.intro + HOLD * T.ph; // ilk baskı
const fin = start + p0.photos.length * T.ph;
/** i. baskı inmiş ve notu yazılmış. */
const print = (i: number) => start + i * T.ph + 92;
const AT = { card: start - 30, finale: fin + 160 };
const video = (p: BirthdayProps) => <BirthdayVideo {...p} music={false} />;

// ---------- Kapak ----------
const BirthdayCover = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>
        30th · 40th · 50th · 60th · any age · photo story
      </Eyebrow>
      <Headline size={112} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        Milestone <Em>Birthday</Em> Video
      </Headline>
      <Pill style={{ marginTop: 34 }}>Personalized with your photos · MP4</Pill>
    </Center>
    {[AT.card, print(0), AT.finale].map((fr, i) => (
      <Phone
        key={i}
        width={400}
        video={video(p0)}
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
      play it at the party
    </Note>
  </AbsoluteFill>
);

// ---------- Hayat hikâyesi ----------
const BirthdayStory = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={210}>
      <Eyebrow>From the very first photo to today</Eyebrow>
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
      up to 15 photos, each with your own caption
    </Note>
  </AbsoluteFill>
);

// ---------- Kart yakın planı ----------
const BirthdayDetails = () => (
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
      their age in gold foil
    </Note>
    <Pointer from={[330, 660]} to={[620, 800]} bend={-30} />
    <Note size={44} rotate={-3} style={{ left: 110, top: 1060, width: 330 }}>
      their name & birth year
    </Note>
    <Pointer from={[380, 1060]} to={[640, 1010]} bend={30} />
    <Note size={44} rotate={3} style={{ left: 1560, top: 640, width: 420 }}>
      "Happy 60th" for any age
    </Note>
    <Pointer from={[1640, 700]} to={[1440, 800]} bend={-40} />
    <Note size={44} rotate={3} style={{ left: 1600, top: 1120, width: 340 }}>
      your message & signature
    </Note>
    <Pointer from={[1620, 1130]} to={[1430, 1050]} bend={40} />
  </AbsoluteFill>
);

// ---------- Temalar ----------
const VARIANTS: [BirthdayProps, string][] = (
  [
    ["ivory", "David", 40, "Est. 1986"],
    ["blush", "Sophie", 30, "Est. 1996"],
    ["sage", "Linda", 50, "Est. 1976"],
    ["noir", "Margaret", 60, "1966 — 2026"],
    ["midnight", "Robert", 70, "1956 — 2026"],
  ] as const
).map(([theme, name, age, since]) => [
  { ...p0, theme, name, age, since },
  theme[0].toUpperCase() + theme.slice(1),
]);
const BirthdayThemes = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>Any age, any style</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Five <Em>timeless</Em> themes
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
      18th, 21st, 30th, 40th, 50th, 60th, 70th, 80th, 90th, 100th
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
      Ivory · Blush · Sage · Noir · Midnight
    </div>
  </AbsoluteFill>
);

// ---------- Nasıl çalışır ----------
const BirthdayHowItWorks = () => (
  <HowItWorks
    steps={[
      [
        "Order & personalize",
        "Fill in their name, age, your message and signature, and pick a theme.",
      ],
      [
        "Send your photos",
        "Up to 15 photos, oldest to newest, with a short caption for each, in Etsy messages or a Google Drive / iCloud link.",
      ],
      [
        "Receive your video",
        "Your MP4 arrives in 2 business days. Play it at the party, or text it to the birthday star.",
      ],
    ]}
    note="Vertical 1080×1920 HD MP4 with music · ends with Happy Birthday"
  />
);

// ---------- Önizleme ----------
const CLIPS: Clip[] = [
  [50, 40],
  [84, 90],
  [216, 110],
  [start + T.ph, 65],
  [fin + 20, 90],
];
const BirthdayPreview = () => (
  <Preview
    video={video(p0)}
    clips={CLIPS}
    eyebrow="Milestone birthday video"
    title={
      <>
        Their story,
        <br />
        <Em>in photos</Em>
      </>
    }
    features={[
      "Their age on a wax seal",
      "Their name in gold foil",
      "Your photos & captions",
      "Ends with Happy Birthday",
    ]}
    end={
      <>
        A gift they'll <Em>replay</Em>.
      </>
    }
  />
);

// Freeze edilen kare kompozisyon süresinin içinde olmalı, yoksa 0. kareye düşer.
const still = {
  width: W,
  height: H,
  fps: 30,
  durationInFrames: birthdayDuration(p0.photos.length),
};
export const BirthdayEtsyComposition = () => (
  <Folder name="Etsy-Birthday">
    <Composition
      id="BirthdayEtsyPreview"
      component={BirthdayPreview}
      durationInFrames={previewLength(CLIPS)}
      fps={30}
      width={1440}
      height={1080}
    />
    <Composition id="BirthdayEtsyCover" component={BirthdayCover} {...still} />
    <Composition id="BirthdayEtsyStory" component={BirthdayStory} {...still} />
    <Composition
      id="BirthdayEtsyDetails"
      component={BirthdayDetails}
      {...still}
    />
    <Composition
      id="BirthdayEtsyThemes"
      component={BirthdayThemes}
      {...still}
    />
    <Composition
      id="BirthdayEtsyHowItWorks"
      component={BirthdayHowItWorks}
      {...still}
    />
  </Folder>
);
