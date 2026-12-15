// "Will you be my Groomsman?" Etsy ilanı: görseller (2000x1500) ve önizleme videosu (1440x1080, sessiz).
// Video nedime daveti ile aynı (WeddingVideo, GroomsmanProposal kompozisyonu).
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
import { durationFor, T } from "../love-story-video/LoveStoryVideo";
import {
  Clip,
  HowItWorks,
  Phone,
  Preview,
  previewLength,
} from "../love-story-video/EtsyAssets";
import {
  defaultGroomsman,
  WeddingProps,
  WeddingVideo,
} from "../wedding-invitation-video/WeddingVideo";

const W = 2000;
const H = 1500;
const HOLD = 2; // holdFor("proposal")
const v0 = defaultGroomsman;
const start = T.intro + HOLD * T.ph;
const fin = start + v0.photos.length * T.ph;
const AT = { card: start - 30, print: start + T.ph + 92, finale: fin + 160 };
const video = (p: WeddingProps) => <WeddingVideo {...p} music={false} />;

// ---------- Kapak ----------
const COVER: WeddingProps[] = [
  { ...v0, names: "Daniel", role: "Best Man", theme: "noir" },
  v0,
  { ...v0, names: "Chris", theme: "forest" },
];
const GroomsmanCover = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>
        Will you be my groomsman? · wax seal · gold foil
      </Eyebrow>
      <Headline size={112} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        Groomsman <Em>Proposal</Em> Video
      </Headline>
      <Pill style={{ marginTop: 34 }}>Personalized for each of them · MP4</Pill>
    </Center>
    {COVER.map((p, i) => (
      <Phone
        key={i}
        width={400}
        video={video(p)}
        frame={AT.card}
        rotate={[-4, 0, 4][i]}
        style={{
          left: [330, 800, 1270][i],
          top: 600 + (i === 1 ? -30 : 20),
          zIndex: i === 1 ? 1 : 0,
        }}
      />
    ))}
    <Note size={50} rotate={-4} style={{ left: 1440, top: 1380 }}>
      one for each of your guys
    </Note>
  </AbsoluteFill>
);

// ---------- Kart yakın planı ----------
const GroomsmanDetails = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={210}>
      <Eyebrow>Made only for him</Eyebrow>
      <Headline size={96} style={{ marginTop: 20 }}>
        Every word is <Em>yours</Em>
      </Headline>
    </Center>
    <Phone
      width={460}
      video={video(v0)}
      frame={AT.card}
      rotate={-3}
      style={{ left: 470, top: 470 }}
    />
    <Phone
      width={460}
      video={video(v0)}
      frame={AT.finale}
      rotate={3}
      style={{ left: 1070, top: 470 }}
    />
    <Note size={44} rotate={-3} style={{ left: 110, top: 600, width: 330 }}>
      his initial & name in gold foil
    </Note>
    <Pointer from={[330, 700]} to={[640, 830]} bend={-30} />
    <Note size={44} rotate={-3} style={{ left: 110, top: 1060, width: 330 }}>
      any role & your wedding date
    </Note>
    <Pointer from={[380, 1060]} to={[640, 960]} bend={30} />
    <Note size={44} rotate={3} style={{ left: 1580, top: 640, width: 380 }}>
      your own closing line
    </Note>
    <Pointer from={[1640, 700]} to={[1440, 820]} bend={-40} />
    <Note size={44} rotate={3} style={{ left: 1600, top: 1120, width: 340 }}>
      your message & signature
    </Note>
    <Pointer from={[1620, 1130]} to={[1430, 1010]} bend={40} />
  </AbsoluteFill>
);

// ---------- Temalar ----------
const VARIANTS: [WeddingProps, string][] = (
  [
    ["midnight", "Michael", "Groomsman"],
    ["noir", "Daniel", "Best Man"],
    ["forest", "Chris", "Groomsman"],
    ["slate", "Ryan", "Usher"],
    ["ivory", "Matt", "Groomsman"],
  ] as const
).map(([theme, names, role]) => [
  { ...v0, theme, names, role },
  theme[0].toUpperCase() + theme.slice(1),
]);
const GroomsmanThemes = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>Match your wedding colors</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Five <Em>classic</Em> themes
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
      any role: groomsman, best man, usher & more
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
      Midnight · Noir · Forest · Slate · Ivory
    </div>
  </AbsoluteFill>
);

// ---------- Nasıl çalışır ----------
const GroomsmanHowItWorks = () => (
  <HowItWorks
    steps={[
      [
        "Order & personalize",
        "Add the names & roles of your groomsmen, your message and a theme.",
      ],
      [
        "Add photos, if you like",
        "Up to 10 photos of you together in Etsy messages or a Google Drive / iCloud link, or none at all.",
      ],
      [
        "Receive your videos",
        "One MP4 for each person in 2 business days. Text it, email it or share it on WhatsApp.",
      ],
    ]}
    note="Vertical 1080×1920 HD MP4 with music · one video per person"
  />
);

// ---------- Önizleme ----------
const CLIPS: Clip[] = [
  [50, 40],
  [84, 90],
  [216, 120],
  [start + T.ph, 60],
  [fin + 20, 85],
];
const GroomsmanPreview = () => (
  <Preview
    video={video(v0)}
    clips={CLIPS}
    eyebrow="Groomsman proposal video"
    title={
      <>
        Will you be
        <br />
        <Em>my groomsman?</Em>
      </>
    }
    features={[
      "His initial on a wax seal",
      "His name in gold foil",
      "Any role, any wording",
      "Your message & signature",
    ]}
    end={
      <>
        Ask them <Em>in style</Em>.
      </>
    }
  />
);

// Freeze edilen kare kompozisyon süresinin içinde olmalı, yoksa 0. kareye düşer.
const still = {
  width: W,
  height: H,
  fps: 30,
  durationInFrames: durationFor(v0.photos.length, HOLD),
};
export const GroomsmanEtsyComposition = () => (
  <Folder name="Etsy-Groomsman">
    <Composition
      id="GroomsmanEtsyPreview"
      component={GroomsmanPreview}
      durationInFrames={previewLength(CLIPS)}
      fps={30}
      width={1440}
      height={1080}
    />
    <Composition
      id="GroomsmanEtsyCover"
      component={GroomsmanCover}
      {...still}
    />
    <Composition
      id="GroomsmanEtsyDetails"
      component={GroomsmanDetails}
      {...still}
    />
    <Composition
      id="GroomsmanEtsyThemes"
      component={GroomsmanThemes}
      {...still}
    />
    <Composition
      id="GroomsmanEtsyHowItWorks"
      component={GroomsmanHowItWorks}
      {...still}
    />
  </Folder>
);
