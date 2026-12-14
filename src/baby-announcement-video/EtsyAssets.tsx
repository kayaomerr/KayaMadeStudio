// Etsy ilanları için tanıtım materyalleri (4:3, 2000x1500 görseller + 1440x1080 önizleme videoları).
// İki ilan: "Gender Reveal Video" ve "Pregnancy Announcement Video". Kapaklar ilana özel,
// diğer görseller iki ilanda ortak. Stil: KayaMade Studio markası (bkz. src/lib/brand.tsx).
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
  Sub,
  Tape,
} from "../lib/brand";
import { SANS, SERIF } from "../theme";
import {
  BabyProps,
  BabyVideo,
  defaultAnnouncement,
  defaultReveal,
  DURATION,
} from "./BabyVideo";

const W = 2000;
const H = 1500;

// Videodaki "dolu" anlar.
const R = { balloons: 80, count: 136, reveal: 300, card: 480 };
const A = { headline: 70, polaroid: 210, date: 360, card: 500 };

const boy: BabyProps = {
  ...defaultReveal,
  gender: "boy",
  palette: "sky",
  babyName: "Baby Rodriguez",
  parents: "Sofia & Daniel",
  dueDate: "August 2027",
};
const girl: BabyProps = defaultReveal;

// ---------- Telefon çerçevesi ----------
const Phone: React.FC<{
  width: number;
  props?: BabyProps;
  frame?: number; // verilirse o kareye dondurulur, yoksa canlı oynar
  rotate?: number;
  style?: React.CSSProperties;
}> = ({ width, props = defaultAnnouncement, frame, rotate = 0, style }) => {
  const bezel = width * 0.035;
  const inner = width - bezel * 2;
  const innerH = inner * (16 / 9);
  const radius = width * 0.12;
  const video = <BabyVideo {...props} music={false} />;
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

const Caption: React.FC<{
  n: string;
  text: string;
  style?: React.CSSProperties;
}> = ({ n, text, style }) => (
  <div
    style={{
      position: "absolute",
      display: "flex",
      alignItems: "baseline",
      gap: 14,
      ...style,
    }}
  >
    <Eyebrow size={22} style={{ color: C.ink }}>
      {n}
    </Eyebrow>
    <div
      style={{
        fontFamily: SERIF,
        fontStyle: "italic",
        fontSize: 44,
        color: C.ink,
      }}
    >
      {text}
    </div>
  </div>
);

// Üç telefon yan yana, ortadaki biraz önde.
const Trio: React.FC<{
  props: BabyProps;
  frames: [number, number, number];
  top: number;
  captions?: [string, string, string];
}> = ({ props, frames, top, captions }) => {
  const w = 400;
  const xs = [330, 800, 1270];
  return (
    <>
      {frames.map((fr, i) => (
        <React.Fragment key={i}>
          <Phone
            width={w}
            props={props}
            frame={fr}
            rotate={[-4, 0, 4][i]}
            style={{ left: xs[i], top: top + (i === 1 ? -30 : 20) }}
          />
          {captions && (
            <Caption
              n={`0${i + 1}`}
              text={captions[i]}
              style={{
                left: xs[i] + 30,
                top: top + 790 + (i === 1 ? -30 : 20),
              }}
            />
          )}
        </React.Fragment>
      ))}
    </>
  );
};

// ---------- Kapaklar ----------
const RevealCover: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>Personalized · Boy or Girl</Eyebrow>
      <Headline size={128} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        Gender <Em>Reveal</Em> Video
      </Headline>
      <Pill style={{ marginTop: 34 }}>
        Your names & date · ready to share MP4
      </Pill>
    </Center>
    <Trio props={girl} frames={[R.balloons, R.count, R.reveal]} top={600} />
    <Note size={50} rotate={-4} style={{ left: 1500, top: 1380 }}>
      3, 2, 1… it&rsquo;s a girl!
    </Note>
  </AbsoluteFill>
);

const AnnouncementCover: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>Personalized · Add your ultrasound</Eyebrow>
      <Headline size={106} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        Pregnancy <Em>Announcement</Em> Video
      </Headline>
      <Pill style={{ marginTop: 34 }}>
        Your names & due date · ready to share MP4
      </Pill>
    </Center>
    <Trio
      props={defaultAnnouncement}
      frames={[A.headline, A.polaroid, A.card]}
      top={600}
    />
    <Note size={50} rotate={-4} style={{ left: 1530, top: 1380 }}>
      with soft music
    </Note>
  </AbsoluteFill>
);

// ---------- Kız / erkek ----------
const PinkOrBlue: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>The big moment</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Pink <Em>or</Em> blue
      </Headline>
      <Sub style={{ marginTop: 24 }}>
        Countdown, color burst & confetti, then your names.
      </Sub>
    </Center>
    <Phone
      width={400}
      props={girl}
      frame={R.reveal}
      rotate={-3}
      style={{ left: 470, top: 560 }}
    />
    <Phone
      width={400}
      props={girl}
      frame={R.card}
      rotate={2}
      style={{ left: 820, top: 590, zIndex: 1 }}
    />
    <Phone
      width={400}
      props={boy}
      frame={R.reveal}
      rotate={4}
      style={{ left: 1170, top: 560 }}
    />
    <Note size={46} rotate={-3} style={{ left: 120, top: 1080, width: 330 }}>
      tell us in the personalization box. We keep it secret!
    </Note>
  </AbsoluteFill>
);

// ---------- Temalar ----------
const THEMES: [BabyProps["palette"], string][] = [
  ["sage", "Sage"],
  ["blush", "Blush"],
  ["sky", "Sky"],
  ["cream", "Cream"],
  ["lavender", "Lavender"],
];
const Themes: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>Pick your theme</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Five <Em>soft</Em> colors
      </Headline>
    </Center>
    {THEMES.map(([p, label], i) => (
      <React.Fragment key={p}>
        <Phone
          width={300}
          props={{ ...defaultAnnouncement, palette: p }}
          frame={A.card}
          rotate={[-3, 2, -1, 3, -2][i]}
          style={{ left: 175 + i * 345, top: 560 }}
        />
        <div
          style={{
            position: "absolute",
            left: 175 + i * 345,
            width: 300,
            top: 1160,
            textAlign: "center",
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: 46,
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
      style={{ left: 0, right: 0, top: 1290, textAlign: "center" }}
    >
      the gender reveal starts in Cream, then bursts into pink or blue
    </Note>
  </AbsoluteFill>
);

// ---------- Nasıl çalışır ----------
const STEPS: [string, string][] = [
  [
    "Order & personalize",
    "Write your names, due date and baby's name in the box. Pick a theme.",
  ],
  [
    "We make your video",
    "Send your ultrasound photo in Etsy messages if you like. Ready in 1–2 days.",
  ],
  [
    "Download & share",
    "Get the MP4 in your Etsy downloads. Post, text or play it at the party.",
  ],
];
const HowItWorks: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>How it works</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Three <Em>easy</Em> steps
      </Headline>
    </Center>
    {STEPS.map(([title, text], i) => (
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
      Vertical 1080×1920 MP4: Instagram, TikTok, Facebook, WhatsApp
    </Note>
  </AbsoluteFill>
);

// ---------- Kişiselleştirme ----------
// Telefon 520 px genişlikte: video 0,447 ölçekte (520·0,93/1080 ≈ 0,447). Oklar öğelerin yerini gösterir.
const custom: BabyProps = {
  ...defaultAnnouncement,
  palette: "blush",
  sibling: "Promoted to big sister: Lily",
};
const Custom: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={210}>
      <Eyebrow>Made for your family</Eyebrow>
      <Headline size={96} style={{ marginTop: 20 }}>
        Everything is <Em>yours</Em>
      </Headline>
    </Center>
    <Phone
      width={460}
      props={custom}
      frame={A.polaroid}
      rotate={-3}
      style={{ left: 470, top: 470 }}
    />
    <Phone
      width={460}
      props={custom}
      frame={A.date}
      rotate={3}
      style={{ left: 1070, top: 470 }}
    />
    <Note size={44} rotate={-3} style={{ left: 110, top: 640, width: 330 }}>
      your ultrasound photo (or our moon)
    </Note>
    <Pointer from={[330, 760]} to={[560, 820]} bend={-40} />
    <Note size={44} rotate={-3} style={{ left: 150, top: 1150, width: 300 }}>
      baby&rsquo;s name
    </Note>
    <Pointer from={[340, 1180]} to={[600, 1090]} bend={40} />
    <Note size={44} rotate={3} style={{ left: 1610, top: 640, width: 320 }}>
      your due date
    </Note>
    <Pointer from={[1640, 720]} to={[1450, 840]} bend={-40} />
    <Note size={44} rotate={3} style={{ left: 1610, top: 1140, width: 330 }}>
      your names & a big sibling
    </Note>
    <Pointer from={[1630, 1150]} to={[1420, 1000]} bend={40} />
  </AbsoluteFill>
);

// ---------- Önizleme videoları (1440x1080) ----------
type Clip = [number, number]; // [videodaki başlangıç karesi, süre]
const END = 60;
const FEATURES = {
  reveal: [
    "Your names & due date",
    "3-2-1 countdown",
    "Pink or blue color burst",
    "MP4 for any phone",
  ],
  announcement: [
    "Your names & due date",
    "Your ultrasound photo",
    "5 soft color themes",
    "MP4 for any phone",
  ],
};
const CLIPS: Record<"reveal" | "announcement", Clip[]> = {
  reveal: [[40, 380]],
  announcement: [
    [6, 96],
    [104, 150],
    [290, 90],
    [420, 80],
  ],
};
const total = (m: "reveal" | "announcement") =>
  CLIPS[m].reduce((a, [, d]) => a + d, 0) + END;

const Preview: React.FC<{ mode: "reveal" | "announcement" }> = ({ mode }) => {
  const f = useCurrentFrame();
  const props = mode === "reveal" ? girl : defaultAnnouncement;
  const clips = CLIPS[mode];
  const endAt = total(mode) - END;
  const endIn = interpolate(f, [endAt, endAt + 14], [0, 1], clamp);
  let at = 0;
  return (
    <AbsoluteFill>
      <Paper />
      <Brand size={50} style={{ left: 70, top: 64 }} />
      <div style={{ position: "absolute", left: 70, top: 200, width: 640 }}>
        <Eyebrow size={18}>Personalized video</Eyebrow>
        <Headline size={76} style={{ marginTop: 18 }}>
          {mode === "reveal" ? (
            <>
              Gender
              <br />
              <Em>Reveal</Em>
            </>
          ) : (
            <>
              Baby
              <br />
              <Em>Announcement</Em>
            </>
          )}
        </Headline>
      </div>
      <div style={{ position: "absolute", left: 70, top: 480 }}>
        {FEATURES[mode].map((t, i) => {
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
            Made for <Em>your</Em> family.
          </Headline>
          <Eyebrow size={20} style={{ marginTop: 26 }}>
            KayaMade Studio
          </Eyebrow>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const RevealPreview: React.FC = () => <Preview mode="reveal" />;
const AnnouncementPreview: React.FC = () => <Preview mode="announcement" />;

// Freeze edilen kare kompozisyon süresinin içinde olmalı, yoksa 0. kareye düşer.
const still = { width: W, height: H, fps: 30, durationInFrames: DURATION };
export const BabyEtsyComposition = () => (
  <Folder name="Etsy-Baby">
    <Composition
      id="BabyEtsyRevealPreview"
      component={RevealPreview}
      durationInFrames={total("reveal")}
      fps={30}
      width={1440}
      height={1080}
    />
    <Composition
      id="BabyEtsyAnnouncementPreview"
      component={AnnouncementPreview}
      durationInFrames={total("announcement")}
      fps={30}
      width={1440}
      height={1080}
    />
    <Composition id="BabyEtsyRevealCover" component={RevealCover} {...still} />
    <Composition
      id="BabyEtsyAnnouncementCover"
      component={AnnouncementCover}
      {...still}
    />
    <Composition id="BabyEtsyPinkOrBlue" component={PinkOrBlue} {...still} />
    <Composition id="BabyEtsyThemes" component={Themes} {...still} />
    <Composition id="BabyEtsyHowItWorks" component={HowItWorks} {...still} />
    <Composition id="BabyEtsyCustom" component={Custom} {...still} />
  </Folder>
);
