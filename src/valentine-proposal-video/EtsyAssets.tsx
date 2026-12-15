// "Will you be my Valentine?" Etsy ilanı: görseller (2000x1500) ve önizleme videosu (1440x1080, sessiz).
// Video nedime daveti ile aynı (WeddingVideo, ValentineProposal kompozisyonu).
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
  defaultValentine,
  WeddingProps,
  WeddingVideo,
} from "../wedding-invitation-video/WeddingVideo";

const W = 2000;
const H = 1500;
const HOLD = 2; // holdFor("proposal")
const v0 = defaultValentine;
const start = T.intro + HOLD * T.ph;
const fin = start + v0.photos.length * T.ph;
const AT = { card: start - 30, print: start + T.ph + 92, finale: fin + 160 };
const video = (p: WeddingProps) => <WeddingVideo {...p} music={false} />;

// ---------- Kapak ----------
const ValentineCover = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>
        Valentine's Day · wax seal · gold foil · your photos
      </Eyebrow>
      <Headline size={112} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        Will You Be My <Em>Valentine?</Em>
      </Headline>
      <Pill style={{ marginTop: 34 }}>Personalized video card · MP4</Pill>
    </Center>
    {[AT.card, AT.print, AT.finale].map((fr, i) => (
      <Phone
        key={i}
        width={400}
        video={video(v0)}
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
      send it on February 14
    </Note>
  </AbsoluteFill>
);

// ---------- Kart yakın planı ----------
const ValentineDetails = () => (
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
      their initial & name in gold foil
    </Note>
    <Pointer from={[330, 700]} to={[640, 830]} bend={-30} />
    <Note size={44} rotate={-3} style={{ left: 110, top: 1060, width: 330 }}>
      Valentine, Galentine or any word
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
    ["rouge", "Emma", "Valentine"],
    ["blush", "Chloe", "Galentine"],
    ["ivory", "Jake", "Valentine"],
    ["noir", "Olivia", "Valentine"],
    ["midnight", "Liam", "Valentine"],
  ] as const
).map(([theme, names, role]) => [
  { ...v0, theme, names, role },
  theme[0].toUpperCase() + theme.slice(1),
]);
const ValentineThemes = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>For your love, or your best friends</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Five <Em>romantic</Em> themes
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
      add your photos together, or keep it just the card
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
      Rouge · Blush · Ivory · Noir · Midnight
    </div>
  </AbsoluteFill>
);

// ---------- Nasıl çalışır ----------
const ValentineHowItWorks = () => (
  <HowItWorks
    steps={[
      [
        "Order & personalize",
        "Fill in their name, your message, signature and theme. For friends: one name per line.",
      ],
      [
        "Add photos, if you like",
        "Up to 10 photos of you together in Etsy messages or a Google Drive / iCloud link, or none at all.",
      ],
      [
        "Receive your video",
        "Your MP4 arrives in 2 business days. Text it, email it or share it on WhatsApp.",
      ],
    ]}
    note="Vertical 1080×1920 HD MP4 with music · order by Feb 10 for Valentine's Day"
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
const ValentinePreview = () => (
  <Preview
    video={video(v0)}
    clips={CLIPS}
    eyebrow="Valentine's Day video card"
    title={
      <>
        Will you be
        <br />
        <Em>my Valentine?</Em>
      </>
    }
    features={[
      "Their initial on a wax seal",
      "Their name in gold foil",
      "Your photos together",
      "Your message & signature",
    ]}
    end={
      <>
        Ask them <Em>beautifully</Em>.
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
export const ValentineEtsyComposition = () => (
  <Folder name="Etsy-Valentine">
    <Composition
      id="ValentineEtsyPreview"
      component={ValentinePreview}
      durationInFrames={previewLength(CLIPS)}
      fps={30}
      width={1440}
      height={1080}
    />
    <Composition
      id="ValentineEtsyCover"
      component={ValentineCover}
      {...still}
    />
    <Composition
      id="ValentineEtsyDetails"
      component={ValentineDetails}
      {...still}
    />
    <Composition
      id="ValentineEtsyThemes"
      component={ValentineThemes}
      {...still}
    />
    <Composition
      id="ValentineEtsyHowItWorks"
      component={ValentineHowItWorks}
      {...still}
    />
  </Folder>
);
