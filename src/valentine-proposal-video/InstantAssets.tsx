// Anında indirilen (isimsiz) "Will you be my Valentine / Galentine?" ilanları: Etsy görselleri (2000x1500).
// Videolar kişiye özel sürümle aynı kart; isim yerine "My Love" / "Bestie", fotoğraf ve tarih yok.
// MP4'ler: products/valentine-proposal-video/instant/README.md'deki order dosyalarıyla order.mjs.
// Kapakta önemli her şey ortadaki kare alanda (x 250–1750): Etsy küçük resmi kareye kırpar.
import React from "react";
import { AbsoluteFill, Composition, Folder } from "remotion";
import { Brand, C, Center, Em, Eyebrow, Headline, Note, Paper, Pill } from "../lib/brand";
import { SANS, SERIF } from "../theme";
import { durationFor, T } from "../love-story-video/LoveStoryVideo";
import { HowItWorks, Phone } from "../love-story-video/EtsyAssets";
import { defaultValentine, WeddingProps, WeddingVideo } from "../wedding-invitation-video/WeddingVideo";

const W = 2000;
const H = 1500;
const HOLD = 2;
const start = T.intro + HOLD * T.ph;
// Fotoğrafsız kart: kart açılışı ve final aynı videoda.
const AT = { seal: 60, card: start - 30, finale: start + 160 };
const video = (p: WeddingProps) => <WeddingVideo {...p} music={false} />;

type Kind = "valentine" | "galentine";
const base = (kind: Kind, theme: WeddingProps["theme"]): WeddingProps => ({
  ...defaultValentine,
  photos: [],
  date: "",
  signature: "With love",
  theme,
  ...(kind === "valentine"
    ? {
        names: "My Love",
        role: "Valentine",
        closing: "Forever yours",
        details: ["Every day with you feels like a love story."],
      }
    : {
        names: "Bestie",
        role: "Galentine",
        closing: "Love you, bestie",
        details: ["Life is so much sweeter with you by my side."],
      }),
});

const INFO: Record<
  Kind,
  { word: string; themes: WeddingProps["theme"][]; eyebrow: string; note: string }
> = {
  valentine: {
    word: "Valentine?",
    themes: ["rouge", "blush", "ivory", "noir", "midnight"],
    eyebrow: "Instant download · 5 themes · wax seal · gold foil",
    note: "send it in seconds",
  },
  galentine: {
    word: "Galentine?",
    themes: ["blush", "rouge", "ivory"],
    eyebrow: "Instant download · 3 themes · for your best friend",
    note: "for your bestie",
  },
};

const Cover: React.FC<{ kind: Kind }> = ({ kind }) => {
  const i = INFO[kind];
  const t = i.themes;
  return (
    <AbsoluteFill>
      <Paper />
      <Brand style={{ left: 110, top: 96 }} />
      <Center top={200}>
        <Eyebrow size={26}>{i.eyebrow}</Eyebrow>
        <Headline size={112} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
          Will You Be My <Em>{i.word}</Em>
        </Headline>
        <Pill style={{ marginTop: 34 }}>Instant download video card · MP4</Pill>
      </Center>
      {[AT.seal, AT.finale, AT.card].map((fr, k) => (
        <Phone
          key={k}
          width={400}
          video={video(base(kind, t[k % t.length]))}
          frame={fr}
          rotate={[-4, 0, 4][k]}
          style={{ left: [330, 800, 1270][k], top: 600 + (k === 1 ? -30 : 20), zIndex: k === 1 ? 1 : 0 }}
        />
      ))}
      <Note size={50} rotate={-4} style={{ left: 1440, top: 1380 }}>
        {i.note}
      </Note>
    </AbsoluteFill>
  );
};

const Themes: React.FC<{ kind: Kind }> = ({ kind }) => {
  const t = INFO[kind].themes;
  const n = t.length;
  const w = n === 5 ? 300 : 380;
  const gap = n === 5 ? 340 : 470;
  const left0 = (W - (gap * (n - 1) + w)) / 2;
  return (
    <AbsoluteFill>
      <Paper />
      <Brand style={{ left: 110, top: 96 }} />
      <Center top={230}>
        <Eyebrow>All {n} included in your download</Eyebrow>
        <Headline size={104} style={{ marginTop: 22 }}>
          {n === 5 ? "Five" : "Three"} <Em>pretty</Em> themes
        </Headline>
      </Center>
      {t.map((th, k) => (
        <React.Fragment key={th}>
          <Phone
            width={w}
            video={video(base(kind, th))}
            frame={AT.card + 30}
            rotate={[-3, 1.5, -1, 2, -2][k]}
            style={{ left: left0 + k * gap, top: n === 5 ? 520 : 470 }}
          />
          <div
            style={{
              position: "absolute",
              left: left0 + k * gap,
              width: w,
              top: n === 5 ? 1120 : 1250,
              textAlign: "center",
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 48,
              color: C.ink,
            }}
          >
            {th[0].toUpperCase() + th.slice(1)}
          </div>
        </React.Fragment>
      ))}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1380,
          textAlign: "center",
          fontFamily: SANS,
          fontSize: 24,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: C.soft,
        }}
      >
        Vertical 1080×1920 HD · with music · about 27 seconds
      </div>
    </AbsoluteFill>
  );
};

const How: React.FC<{ kind: Kind }> = ({ kind }) => (
  <HowItWorks
    steps={[
      ["Buy & download", "Your MP4 files are ready right after checkout. No waiting, no forms."],
      [
        "Pick a theme",
        `Choose your favorite of the ${INFO[kind].themes.length} colors included in your download.`,
      ],
      [
        kind === "valentine" ? "Send it to your love" : "Send it to your bestie",
        "Text it, email it or share it on WhatsApp, Instagram or Facebook.",
      ],
    ]}
    note={
      kind === "valentine"
        ? 'Card reads "My Love, will you be my Valentine?" · want their name? see my personalized version'
        : 'Card reads "Bestie, will you be my Galentine?" · want her name? see my personalized version'
    }
  />
);

const still = {
  width: W,
  height: H,
  fps: 30,
  durationInFrames: durationFor(0, HOLD),
};
export const ValentineInstantComposition = () => (
  <Folder name="Etsy-ValentineInstant">
    {(["valentine", "galentine"] as Kind[]).map((k) => (
      <React.Fragment key={k}>
        <Composition id={`Instant-${k}-1cover`} component={() => <Cover kind={k} />} {...still} />
        <Composition id={`Instant-${k}-2themes`} component={() => <Themes kind={k} />} {...still} />
        <Composition id={`Instant-${k}-3how`} component={() => <How kind={k} />} {...still} />
      </React.Fragment>
    ))}
  </Folder>
);
