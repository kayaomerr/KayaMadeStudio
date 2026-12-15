// "Our Love Story" Etsy ilanları için görseller (2000x1500) ve önizleme videosu (1440x1080, sessiz).
// Üç ilan: Valentine (rouge), Anniversary (noir), Birthday (ivory). Kapaklar ilana özel, diğerleri ortak.
// Ayrıca yıl özeti ilanı ("Our 2026 in Photos", midnight): Year* görselleri ve YearEtsyPreview.
// Kapakta önemli her şey ortadaki kare alanda (x 250–1750): Etsy küçük resmi kareye kırpar.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Folder,
  Freeze,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
} from "remotion";
import {
  Brand,
  C,
  Center,
  clamp,
  Em,
  Eyebrow,
  Headline,
  KMark,
  Note,
  Paper,
  Pill,
  Pointer,
  Tape,
} from "../lib/brand";
import { SANS, SERIF } from "../theme";
import {
  defaultLove,
  defaultYear,
  durationFor,
  LoveProps,
  LoveStoryVideo,
  T,
  YEAR,
} from "./LoveStoryVideo";

const W = 2000;
const H = 1500;
const N = defaultLove.photos.length;
const FIN = T.intro + N * T.ph;
// Videodaki "dolu" anlar.
const F = {
  envelope: 60,
  open: 150,
  cover: 292,
  print: T.intro + 3 * T.ph + 92, // Paris baskısı, notu yazılmış
  print2: T.intro + 4 * T.ph + 92,
  finale: FIN + 160,
};

const valentine: LoveProps = defaultLove;
const anniversary: LoveProps = {
  ...defaultLove,
  names: "Sofia & Mateo",
  occasion: "anniversary",
  since: "Since May 2021",
  message: "Five years, a hundred adventures and still my favorite person.",
  signature: "Mateo",
  theme: "noir",
};
const birthday: LoveProps = {
  ...defaultLove,
  names: "Olivia & Noah",
  intro: "Happy birthday, my love",
  occasion: "birthday",
  since: "Together since 2018",
  message: "Here's to you, and to every year we get to share.",
  signature: "Noah",
  theme: "ivory",
};

// ---------- Telefon çerçevesi ----------
export const Phone: React.FC<{
  width: number;
  props?: LoveProps;
  video?: React.ReactNode; // verilirse Love Story yerine bu video gösterilir (düğün ilanı)
  frame?: number; // verilirse o kareye dondurulur, yoksa canlı oynar
  rotate?: number;
  style?: React.CSSProperties;
}> = ({ width, props = valentine, video: node, rotate = 0, frame, style }) => {
  const bezel = width * 0.035;
  const inner = width - bezel * 2;
  const innerH = inner * (16 / 9);
  const radius = width * 0.12;
  const video = node ?? <LoveStoryVideo {...props} music={false} />;
  return (
    <div
      style={{
        position: "absolute",
        width,
        height: innerH + bezel * 2,
        padding: bezel,
        background: "#141312",
        borderRadius: radius,
        boxShadow:
          "0 0 0 2px #3A3733 inset, 0 40px 80px rgba(40,28,18,0.25), 0 12px 24px rgba(40,28,18,0.16)",
        transform: `rotate(${rotate}deg)`,
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          width: inner,
          height: innerH,
          overflow: "hidden",
          borderRadius: radius - bezel,
        }}
      >
        <div
          style={{
            width: 1080,
            height: 1920,
            transform: `scale(${inner / 1080})`,
            transformOrigin: "0 0",
          }}
        >
          {frame === undefined ? video : <Freeze frame={frame}>{video}</Freeze>}
        </div>
        <div
          style={{
            position: "absolute",
            top: inner * 0.035,
            left: "50%",
            width: inner * 0.3,
            height: inner * 0.085,
            marginLeft: -inner * 0.15,
            background: "#0B0B0B",
            borderRadius: 999,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(120deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 35%)",
          }}
        />
      </div>
    </div>
  );
};

const Trio: React.FC<{
  props: LoveProps;
  frames: [number, number, number];
  top: number;
}> = ({ props, frames, top }) => {
  const xs = [330, 800, 1270];
  return (
    <>
      {frames.map((fr, i) => (
        <Phone
          key={i}
          width={400}
          props={props}
          frame={fr}
          rotate={[-4, 0, 4][i]}
          style={{
            left: xs[i],
            top: top + (i === 1 ? -30 : 20),
            zIndex: i === 1 ? 1 : 0,
          }}
        />
      ))}
    </>
  );
};

// ---------- Kapaklar ----------
const Cover: React.FC<{
  props: LoveProps;
  eyebrow: string;
  title: React.ReactNode;
  size: number;
  note: string;
}> = ({ props, eyebrow, title, size, note }) => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>{eyebrow}</Eyebrow>
      <Headline size={size} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        {title}
      </Headline>
      <Pill style={{ marginTop: 34 }}>Made from your photos · MP4</Pill>
    </Center>
    <Trio props={props} frames={[F.cover, F.print, F.finale]} top={600} />
    <Note size={50} rotate={-4} style={{ left: 1480, top: 1380 }}>
      {note}
    </Note>
  </AbsoluteFill>
);
const ValentineCover = () => (
  <Cover
    props={valentine}
    eyebrow="Valentine's Day · wax seal · gold foil"
    title={
      <>
        Our <Em>Love Story</Em> Video
      </>
    }
    size={122}
    note="with your notes & photos"
  />
);
const AnniversaryCover = () => (
  <Cover
    props={anniversary}
    eyebrow="Anniversary gift · wax seal · gold foil"
    title={
      <>
        Anniversary <Em>Photo</Em> Video
      </>
    }
    size={116}
    note="every year, a new print"
  />
);
const BirthdayCover = () => (
  <Cover
    props={birthday}
    eyebrow="Birthday gift for him or her · gold foil"
    title={
      <>
        Birthday <Em>Love Story</Em> Video
      </>
    }
    size={112}
    note="your photos, your words"
  />
);

// ---------- Baskılar ----------
const Prints: React.FC<{
  props?: LoveProps;
  notes?: [string, string, string, string];
}> = ({
  props = valentine,
  notes = [
    "your photos land on linen like real prints",
    "a handwritten note under each photo",
    "numbered like a gallery",
    "original piano music",
  ],
}) => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={210}>
      <Eyebrow>Every photo, a keepsake</Eyebrow>
      <Headline size={100} style={{ marginTop: 20 }}>
        Fine-art <Em>prints</Em>, one by one
      </Headline>
    </Center>
    <Phone
      width={460}
      props={props}
      frame={F.print}
      rotate={-3}
      style={{ left: 520, top: 470 }}
    />
    <Phone
      width={460}
      props={props}
      frame={F.print2}
      rotate={3}
      style={{ left: 1030, top: 470 }}
    />
    <Note size={44} rotate={-3} style={{ left: 110, top: 600, width: 360 }}>
      {notes[0]}
    </Note>
    <Pointer from={[330, 720]} to={[620, 760]} bend={-30} />
    <Note size={44} rotate={-3} style={{ left: 120, top: 1080, width: 340 }}>
      {notes[1]}
    </Note>
    <Pointer from={[360, 1090]} to={[700, 1080]} bend={30} />
    <Note size={44} rotate={3} style={{ left: 1580, top: 640, width: 340 }}>
      {notes[2]}
    </Note>
    <Pointer from={[1620, 700]} to={[1430, 1100]} bend={-60} />
    <Note size={44} rotate={3} style={{ left: 1600, top: 1150, width: 330 }}>
      {notes[3]}
    </Note>
  </AbsoluteFill>
);

// ---------- Temalar ----------
const THEMES: [LoveProps, string, string][] = [
  [valentine, "Rouge", "Valentine's Day"],
  [birthday, "Ivory", "Birthday"],
  [anniversary, "Noir", "Anniversary"],
];
const Themes: React.FC<{
  themes?: [LoveProps, string, string][];
  note?: string;
}> = ({
  themes = THEMES,
  note = "any theme works for any occasion: just tell us which one",
}) => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>Pick your look</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Three <Em>timeless</Em> themes
      </Headline>
    </Center>
    {themes.map(([props, label, occ], i) => (
      <React.Fragment key={label}>
        <Phone
          width={360}
          props={props}
          frame={F.finale}
          rotate={[-3, 1, 3][i]}
          style={{ left: 340 + i * 480, top: 500 }}
        />
        <div
          style={{
            position: "absolute",
            left: 340 + i * 480,
            width: 360,
            top: 1185,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 50,
              color: C.ink,
            }}
          >
            {label}
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontSize: 24,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: C.soft,
              marginTop: 8,
            }}
          >
            {occ}
          </div>
        </div>
      </React.Fragment>
    ))}
    <Note
      size={44}
      rotate={-2}
      style={{ left: 0, right: 0, top: 1340, textAlign: "center" }}
    >
      {note}
    </Note>
  </AbsoluteFill>
);

// ---------- Nasıl çalışır ----------
const STEPS: [string, string][] = [
  [
    "Order & personalize",
    "Fill in your names, the occasion, your message and pick a theme.",
  ],
  [
    "Send your photos",
    "5 to 15 photos in Etsy messages or a Google Drive / iCloud link, with a note for each if you like.",
  ],
  [
    "Receive your video",
    "Your MP4 arrives in 2 business days. Text it, post it or play it on the TV.",
  ],
];
export const HowItWorks: React.FC<{
  steps?: [string, string][];
  note?: string;
}> = ({
  steps = STEPS,
  note = "Vertical 1080×1920 HD MP4 with music, for any phone",
}) => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>How it works</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Three <Em>easy</Em> steps
      </Headline>
    </Center>
    {steps.map(([title, text], i) => (
      <div
        key={title}
        style={{
          position: "absolute",
          left: 150 + i * 590,
          top: 560,
          width: 520,
          height: 600,
          background: C.card,
          borderRadius: 6,
          boxShadow:
            "0 20px 50px rgba(60,45,30,0.12), 0 2px 6px rgba(60,45,30,0.08)",
          padding: "70px 56px",
          transform: `rotate(${[-1.5, 1, -0.8][i]}deg)`,
        }}
      >
        <Tape
          w={150}
          h={42}
          rotate={[-5, 4, -3][i]}
          style={{ left: 185, top: -20 }}
        />
        <div
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: 120,
            color: C.ink,
            lineHeight: 1,
          }}
        >
          {i + 1}
        </div>
        <div
          style={{
            fontFamily: SERIF,
            fontWeight: 500,
            fontSize: 52,
            color: C.ink,
            marginTop: 50,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontSize: 31,
            lineHeight: 1.45,
            color: C.soft,
            marginTop: 22,
          }}
        >
          {text}
        </div>
      </div>
    ))}
    <Note
      size={52}
      rotate={-2}
      style={{ left: 0, right: 0, top: 1260, textAlign: "center" }}
    >
      {note}
    </Note>
  </AbsoluteFill>
);

// ---------- Kişiselleştirme ----------
// Telefon 460 px: video ölçeği 460·0,93/1080 ≈ 0,396.
const Custom: React.FC<{
  props?: LoveProps;
  eyebrow?: string;
  notes?: [string, string, string, string];
}> = ({
  props = valentine,
  eyebrow = "Made only for the two of you",
  notes = [
    "your initials & names",
    "since the day you met",
    "the occasion in gold foil",
    "your message & signature",
  ],
}) => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={210}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <Headline size={96} style={{ marginTop: 20 }}>
        Every word is <Em>yours</Em>
      </Headline>
    </Center>
    <Phone
      width={460}
      props={props}
      frame={F.cover}
      rotate={-3}
      style={{ left: 470, top: 470 }}
    />
    <Phone
      width={460}
      props={props}
      frame={F.finale}
      rotate={3}
      style={{ left: 1070, top: 470 }}
    />
    <Note size={44} rotate={-3} style={{ left: 120, top: 560, width: 320 }}>
      {notes[0]}
    </Note>
    <Pointer from={[330, 620]} to={[640, 720]} bend={-30} />
    <Note size={44} rotate={-3} style={{ left: 110, top: 1070, width: 330 }}>
      {notes[1]}
    </Note>
    <Pointer from={[380, 1070]} to={[640, 1030]} bend={30} />
    <Note size={44} rotate={3} style={{ left: 1600, top: 640, width: 330 }}>
      {notes[2]}
    </Note>
    <Pointer from={[1640, 700]} to={[1440, 820]} bend={-40} />
    <Note size={44} rotate={3} style={{ left: 1600, top: 1120, width: 340 }}>
      {notes[3]}
    </Note>
    <Pointer from={[1620, 1130]} to={[1430, 1010]} bend={40} />
  </AbsoluteFill>
);

// ---------- Önizleme videosu (1440x1080, Etsy için sessiz, 15 sn altı) ----------
export type Clip = [number, number]; // [videodaki başlangıç karesi, süre]
const END = 40;
export const previewLength = (clips: Clip[]) =>
  clips.reduce((a, [, d]) => a + d, 0) + END;
const FEATURES = [
  "Your initials on a wax seal",
  "Your photos as keepsake prints",
  "A handwritten note on each",
  "Your message in gold foil",
];
const CLIPS: Clip[] = [
  [50, 50],
  [84, 90],
  [216, 50],
  [T.intro, 75],
  [T.intro + T.ph, 60],
  [FIN + 20, 80],
];
const PREVIEW = previewLength(CLIPS);

export const Preview: React.FC<{
  props?: LoveProps;
  video?: React.ReactNode;
  clips?: Clip[];
  eyebrow?: string;
  title?: React.ReactNode;
  features?: string[];
  end?: React.ReactNode;
}> = ({
  props = valentine,
  video,
  clips = CLIPS,
  eyebrow = "Personalized photo video",
  title = (
    <>
      Our
      <br />
      <Em>Love Story</Em>
    </>
  ),
  features = FEATURES,
  end = (
    <>
      Your story, <Em>beautifully</Em> told.
    </>
  ),
}) => {
  const f = useCurrentFrame();
  const endAt = previewLength(clips) - END;
  const endIn = interpolate(f, [endAt, endAt + 14], [0, 1], clamp);
  let at = 0;
  return (
    <AbsoluteFill>
      <Paper />
      <Brand size={50} style={{ left: 70, top: 64 }} />
      <div style={{ position: "absolute", left: 70, top: 200, width: 640 }}>
        <Eyebrow size={18}>{eyebrow}</Eyebrow>
        <Headline size={80} style={{ marginTop: 18 }}>
          {title}
        </Headline>
      </div>
      <div style={{ position: "absolute", left: 70, top: 480 }}>
        {features.map((t, i) => {
          const k = spring({
            frame: f - 20 - i * 40,
            fps: 30,
            config: { damping: 16 },
          });
          return (
            <div
              key={t}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 18,
                marginBottom: 30,
                opacity: k,
                transform: `translateX(${(1 - k) * -20}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  fontSize: 34,
                  color: C.soft,
                }}
              >
                0{i + 1}
              </div>
              <div style={{ fontFamily: SANS, fontSize: 30, color: C.ink }}>
                {t}
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 860,
          top: 60,
          transform: "rotate(2deg)",
        }}
      >
        {clips.map(([start, dur], i) => {
          const from = at;
          at += dur;
          return (
            <Sequence
              key={i}
              from={from}
              durationInFrames={i === clips.length - 1 ? dur + END : dur}
              layout="none"
            >
              <Sequence from={-start} layout="none">
                <Phone
                  width={500}
                  props={props}
                  video={video}
                  style={{ position: "absolute", left: 0, top: 0 }}
                />
              </Sequence>
            </Sequence>
          );
        })}
      </div>
      <AbsoluteFill style={{ opacity: Math.min(1, endIn * 1.2) }}>
        <Paper />
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
          }}
        >
          <KMark size={120} />
          <Headline size={84} style={{ marginTop: 50 }}>
            {end}
          </Headline>
          <Eyebrow size={20} style={{ marginTop: 26 }}>
            KayaMade Studio
          </Eyebrow>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Yıl özeti ("Our 2026 in Photos") ----------
const year = defaultYear;
const yearNoir: LoveProps = {
  ...defaultYear,
  names: "Sofia & Mateo",
  signature: "Sofia & Mateo",
  message: "To the best year yet, and to everything still ahead.",
  theme: "noir",
};
const yearIvory: LoveProps = {
  ...defaultYear,
  names: "Olivia & Noah",
  signature: "Olivia",
  message: "Thank you for every little adventure this year.",
  theme: "ivory",
};
const YearCover = () => (
  <Cover
    props={year}
    eyebrow="New Year gift · family & couples · gold foil"
    title={
      <>
        Our <Em>{YEAR}</Em> in Photos
      </>
    }
    size={124}
    note="fireworks at midnight"
  />
);
const YearPrints = () => (
  <Prints
    props={year}
    notes={[
      "your year lands on linen like real prints",
      "a month or memory under each",
      "numbered like a gallery",
      "Auld Lang Syne & fireworks at the end",
    ]}
  />
);
const YearThemes = () => (
  <Themes
    themes={[
      [year, "Midnight", "New Year edition"],
      [yearIvory, "Ivory", "Ivory & gold"],
      [yearNoir, "Noir", "Black & gold"],
    ]}
    note="every theme ends with fireworks and Happy New Year"
  />
);
const YearHowItWorks = () => (
  <HowItWorks
    steps={[
      [
        "Order & personalize",
        "Fill in your family or couple name, a line for your year and your message.",
      ],
      [
        "Send your photos",
        "5 to 15 photos in Etsy messages or a Google Drive / iCloud link, with a month or memory for each.",
      ],
      [
        "Receive your video",
        "Your MP4 arrives in 2 business days. Share it at midnight or play it on the TV.",
      ],
    ]}
    note={`Order by December 28 for New Year's Eve · ${YEAR + 1} on the final card`}
  />
);
const YearCustom = () => (
  <Custom
    props={year}
    eyebrow="Made only for your family"
    notes={[
      "your family name & initial",
      "a line for your year",
      `Happy New Year ${YEAR + 1} in gold foil`,
      "your message & signature",
    ]}
  />
);
const YearPreview = () => (
  <Preview
    props={year}
    eyebrow="Personalized New Year video"
    title={
      <>
        Our {YEAR}
        <br />
        <Em>in Photos</Em>
      </>
    }
    features={[
      "Your initial on a wax seal",
      "Your year as keepsake prints",
      "A month or memory on each",
      "Fireworks at midnight",
    ]}
    end={
      <>
        Here&apos;s to <Em>your</Em> year.
      </>
    }
  />
);

// Freeze edilen kare kompozisyon süresinin içinde olmalı, yoksa 0. kareye düşer.
const still = {
  width: W,
  height: H,
  fps: 30,
  durationInFrames: durationFor(N),
};
export const LoveEtsyComposition = () => (
  <Folder name="Etsy-Love">
    <Composition
      id="LoveEtsyPreview"
      component={Preview}
      durationInFrames={PREVIEW}
      fps={30}
      width={1440}
      height={1080}
    />
    <Composition
      id="LoveEtsyValentineCover"
      component={ValentineCover}
      {...still}
    />
    <Composition
      id="LoveEtsyAnniversaryCover"
      component={AnniversaryCover}
      {...still}
    />
    <Composition
      id="LoveEtsyBirthdayCover"
      component={BirthdayCover}
      {...still}
    />
    <Composition id="LoveEtsyPrints" component={Prints} {...still} />
    <Composition id="LoveEtsyThemes" component={Themes} {...still} />
    <Composition id="LoveEtsyHowItWorks" component={HowItWorks} {...still} />
    <Composition id="LoveEtsyCustom" component={Custom} {...still} />
    <Composition
      id="YearEtsyPreview"
      component={YearPreview}
      durationInFrames={PREVIEW}
      fps={30}
      width={1440}
      height={1080}
    />
    <Composition id="YearEtsyCover" component={YearCover} {...still} />
    <Composition id="YearEtsyPrints" component={YearPrints} {...still} />
    <Composition id="YearEtsyThemes" component={YearThemes} {...still} />
    <Composition
      id="YearEtsyHowItWorks"
      component={YearHowItWorks}
      {...still}
    />
    <Composition id="YearEtsyCustom" component={YearCustom} {...still} />
  </Folder>
);
