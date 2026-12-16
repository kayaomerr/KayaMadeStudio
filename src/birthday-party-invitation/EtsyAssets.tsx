// Doğum günü partisi video davetiyesi Etsy ilanı: görseller (2000x1500) ve önizleme videosu (1440x1080, sessiz).
// Video düğün davetiyesi altyapısında (WeddingVideo, kind "party", party "birthday", BirthdayPartyInvitation).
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
  defaultBirthdayParty,
  PARTY_TAIL,
  WeddingProps,
  WeddingVideo,
} from "../wedding-invitation-video/WeddingVideo";

const W = 2000;
const H = 1500;
const HOLD = 2; // holdFor("party")
const v0 = defaultBirthdayParty;
const start = T.intro + HOLD * T.ph;
const fin = start + v0.photos.length * T.ph;
const AT = { card: start - 30, print: start + T.ph + 92, finale: fin + 160 };
const video = (p: WeddingProps) => <WeddingVideo {...p} music={false} />;

// ---------- Kapak ----------
const COVER: [WeddingProps, number][] = [
  [
    {
      ...v0,
      names: "Daniel",
      monogram: "50",
      role: "Daniel's 50th Birthday",
      theme: "midnight",
    },
    AT.card,
  ],
  [v0, AT.card],
  [{ ...v0, theme: "sage" }, AT.finale],
];
const BdayCover = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>
        Any age · text it, email it, share it
      </Eyebrow>
      <Headline size={112} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        Birthday <Em>Video</Em> Invitation
      </Headline>
      <Pill style={{ marginTop: 34 }}>We personalize it for you · MP4</Pill>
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
      no editing, ready in 24 hours
    </Note>
  </AbsoluteFill>
);

// ---------- Kart yakın planı ----------
const BdayDetails = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={210}>
      <Eyebrow>Made only for your celebration</Eyebrow>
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
      their age on a wax seal
    </Note>
    <Pointer from={[330, 700]} to={[640, 830]} bend={-30} />
    <Note size={44} rotate={-3} style={{ left: 110, top: 1060, width: 330 }}>
      date, time & address
    </Note>
    <Pointer from={[380, 1060]} to={[640, 960]} bend={30} />
    <Note size={44} rotate={3} style={{ left: 1590, top: 600, width: 360 }}>
      Happy Birthday melody at the end
    </Note>
    <Pointer from={[1640, 700]} to={[1440, 820]} bend={-40} />
    <Note size={44} rotate={3} style={{ left: 1600, top: 1120, width: 340 }}>
      dress code & RSVP
    </Note>
    <Pointer from={[1620, 1130]} to={[1430, 1010]} bend={40} />
  </AbsoluteFill>
);

// ---------- Temalar ----------
const VARIANTS: [WeddingProps, string][] = (
  [
    ["blush", "Emma", 30],
    ["ivory", "Grace", 70],
    ["sage", "Olivia", 40],
    ["midnight", "Daniel", 50],
    ["noir", "Ryan", 21],
  ] as const
).map(([theme, names, age]) => [
  {
    ...v0,
    theme,
    names,
    monogram: String(age),
    role: `${names}'s ${age}${age === 21 ? "st" : "th"} Birthday`,
  },
  theme[0].toUpperCase() + theme.slice(1),
]);
const BdayThemes = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>Match your party colors</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Five <Em>elegant</Em> themes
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
      30th, 40th, 50th, 60th, sweet 16 or surprise party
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
      Blush · Ivory · Sage · Midnight · Noir
    </div>
  </AbsoluteFill>
);

// ---------- Nasıl çalışır ----------
const BdayHowItWorks = () => (
  <HowItWorks
    steps={[
      [
        "Order & personalize",
        "Add the name, age, date, time, address, dress code, RSVP and a theme.",
      ],
      [
        "Add photos, if you like",
        "Up to 6 photos of the birthday star in Etsy messages, or none at all.",
      ],
      [
        "Receive your video",
        "Your MP4 arrives within 24 hours. Text it, email it or share it on WhatsApp.",
      ],
    ]}
    note="Vertical 1080×1920 HD MP4 · ends with a Happy Birthday melody"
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
const BdayPreview = () => (
  <Preview
    video={video(v0)}
    clips={CLIPS}
    eyebrow="Birthday party video invitation"
    title={
      <>
        Celebrate
        <br />
        <Em>in style</Em>
      </>
    }
    features={[
      "Their age on a wax seal",
      "Gold foil name & birthday",
      "Date, address, dress code & RSVP",
      "Happy Birthday melody",
    ]}
    end={
      <>
        Let the party <Em>begin</Em>.
      </>
    }
  />
);

// Freeze edilen kare kompozisyon süresinin içinde olmalı, yoksa 0. kareye düşer.
const still = {
  width: W,
  height: H,
  fps: 30,
  durationInFrames: durationFor(v0.photos.length, HOLD) + PARTY_TAIL,
};
export const BdayPartyEtsyComposition = () => (
  <Folder name="Etsy-BdayParty">
    <Composition
      id="BdayPartyEtsyPreview"
      component={BdayPreview}
      durationInFrames={previewLength(CLIPS)}
      fps={30}
      width={1440}
      height={1080}
    />
    <Composition
      id="BdayPartyEtsyCover"
      component={BdayCover}
      {...still}
    />
    <Composition
      id="BdayPartyEtsyDetails"
      component={BdayDetails}
      {...still}
    />
    <Composition
      id="BdayPartyEtsyThemes"
      component={BdayThemes}
      {...still}
    />
    <Composition
      id="BdayPartyEtsyHowItWorks"
      component={BdayHowItWorks}
      {...still}
    />
  </Folder>
);
