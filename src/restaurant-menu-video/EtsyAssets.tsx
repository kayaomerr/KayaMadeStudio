// Etsy ilanı için tanıtım materyalleri: önizleme videosu + 5 ürün görseli (4:3, 2000x1500).
// Stil: KayaMade Studio markası (kâğıt zemin, serif başlık, bant, el yazısı not, K logosu).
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
  clamp,
  Em,
  Eyebrow,
  Headline,
  KMark,
  Note,
  Paper,
  Tape,
} from "../lib/brand";
import { SANS, SERIF } from "../theme";
import { defaultMenuProps, MenuProps, MenuVideo, SCREEN } from "./MenuVideo";

const W = 2000;
const H = 1500;

// Her menü ekranının "dolu" anı: giriş animasyonları bitmiş, geçiş başlamamış.
const peak = (i: number) => i * SCREEN + 110;

// ---------- TV çerçevesi ----------
const TV: React.FC<{
  width: number;
  props?: MenuProps;
  frame?: number; // verilirse o kareye dondurulur, yoksa canlı oynar
  style?: React.CSSProperties;
}> = ({ width, props = defaultMenuProps, frame, style }) => {
  const bezel = Math.max(8, width * 0.012);
  const inner = width - bezel * 2;
  const scale = inner / 1920;
  const video = <MenuVideo {...props} />;
  return (
    <div
      style={{
        position: "absolute",
        width,
        height: inner * (9 / 16) + bezel * 2,
        padding: bezel,
        background: "#0E0D0C",
        borderRadius: bezel * 0.9,
        boxShadow:
          "0 2px 0 rgba(255,255,255,0.06) inset, 0 40px 80px rgba(40,28,18,0.28), 0 12px 24px rgba(40,28,18,0.18)",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          width: inner,
          height: inner * (9 / 16),
          overflow: "hidden",
          borderRadius: 2,
        }}
      >
        <div
          style={{
            width: 1920,
            height: 1080,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
        >
          {frame === undefined ? video : <Freeze frame={frame}>{video}</Freeze>}
        </div>
        {/* Ekran camı yansıması */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(115deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 38%)",
          }}
        />
      </div>
    </div>
  );
};

const Sub: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <div
    style={{
      fontFamily: SANS,
      fontSize: 36,
      lineHeight: 1.4,
      color: C.soft,
      ...style,
    }}
  >
    {children}
  </div>
);

const Center: React.FC<{ top: number; children: React.ReactNode }> = ({
  top,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      width: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
    }}
  >
    {children}
  </div>
);

// ---------- 1. Kapak ----------
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={236}>
      <Eyebrow size={26}>For cafés, bakeries & restaurants</Eyebrow>
      <Headline size={124} style={{ marginTop: 26, whiteSpace: "nowrap" }}>
        Digital <Em>Menu Board</Em> Video
      </Headline>
      <Sub style={{ marginTop: 22 }}>
        Your menu, prices & photos, looping on your TV.
      </Sub>
    </Center>
    <TV width={1420} frame={peak(0)} style={{ left: 290, top: 560 }} />
    <Tape w={190} h={50} rotate={-6} style={{ left: 250, top: 540 }} />
    <Tape w={190} h={50} rotate={5} style={{ left: 1560, top: 540 }} />
    <Note size={50} rotate={-3} style={{ left: 1290, top: 1395 }}>
      custom MP4 · made for your café
    </Note>
  </AbsoluteFill>
);

// ---------- 2. Ekranlar ----------
const SCREEN_NAMES = ["Coffee", "Tea & More", "Bakery"];
const Screens: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>What your guests see</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        One menu, <Em>three</Em> screens
      </Headline>
    </Center>
    {SCREEN_NAMES.map((name, i) => {
      const left = 130 + i * 600;
      const rot = [-2, 1.2, -1][i];
      return (
        <div
          key={name}
          style={{
            position: "absolute",
            left,
            top: 560 + (i === 1 ? -20 : 10),
            width: 540,
            transform: `rotate(${rot}deg)`,
          }}
        >
          <TV width={540} frame={peak(i)} style={{ position: "relative" }} />
          <Tape w={130} h={38} rotate={-4} style={{ left: 205, top: -18 }} />
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 16,
              marginTop: 34,
            }}
          >
            <Eyebrow size={22} style={{ color: C.ink }}>
              0{i + 1}
            </Eyebrow>
            <div
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: 44,
                color: C.ink,
              }}
            >
              {name}
            </div>
          </div>
        </div>
      );
    })}
    <Note
      size={52}
      rotate={-2}
      style={{ left: 0, right: 0, top: 1150, textAlign: "center" }}
    >
      8 seconds each, then it loops all day. No gaps, no jumps.
    </Note>
    <Sub
      style={{
        position: "absolute",
        top: 1270,
        width: "100%",
        textAlign: "center",
        fontSize: 32,
      }}
    >
      1 to 3 screens · up to 8 items per screen
    </Sub>
  </AbsoluteFill>
);

// ---------- 3. Nasıl çalışır ----------
const STEPS = [
  ["Place your order", "Choose your color at checkout."],
  ["Send your menu", "Items, prices, your logo and photos."],
  ["Get your video", "Ready-to-play MP4 for any TV."],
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
          height: 520,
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
            fontSize: 54,
            color: C.ink,
            marginTop: 50,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontSize: 34,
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
      style={{ left: 0, right: 0, top: 1210, textAlign: "center" }}
    >
      Plays from a USB stick on most smart TVs. No apps, no subscription.
    </Note>
  </AbsoluteFill>
);

// ---------- 4. Renkler ----------
const COLORS: [string, string][] = [
  ["Gold", "#D9A066"],
  ["Sage", "#8FAE88"],
  ["Terracotta", "#D9734E"],
  ["Rose", "#D99A9A"],
];
const Colors: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={210}>
      <Eyebrow>Pick your color</Eyebrow>
      <Headline size={96} style={{ marginTop: 20 }}>
        Matches <Em>your</Em> brand
      </Headline>
    </Center>
    {COLORS.map(([name, hex], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      return (
        <div
          key={name}
          style={{
            position: "absolute",
            left: 280 + col * 760,
            top: 440 + row * 520,
            width: 680,
          }}
        >
          <TV
            width={680}
            frame={peak(i % 3)}
            props={{ ...defaultMenuProps, accent: hex }}
            style={{ position: "relative" }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              marginTop: 26,
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                background: hex,
              }}
            />
            <div
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: 42,
                color: C.ink,
              }}
            >
              {name}
            </div>
          </div>
        </div>
      );
    })}
    <Note size={46} rotate={-3} style={{ left: 1420, top: 1395 }}>
      or send us your own color code
    </Note>
  </AbsoluteFill>
);

// Elle çizilmiş ok: from'dan to'ya kavisli çizgi, bend kavisin yana sapması (px).
const Pointer: React.FC<{
  from: [number, number];
  to: [number, number];
  bend: number;
}> = ({ from: [x1, y1], to: [x2, y2], bend }) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const cx = mx + (-(y2 - y1) / len) * bend;
  const cy = my + ((x2 - x1) / len) * bend;
  const ang = (Math.atan2(y2 - cy, x2 - cx) * 180) / Math.PI;
  const stroke = {
    fill: "none",
    stroke: C.ink,
    strokeWidth: 3.2,
    strokeLinecap: "round",
  } as const;
  return (
    <svg
      width={W}
      height={H}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      {/* Açık renkli kenar: ok koyu TV ekranının üstünde de görünür */}
      {[{ ...stroke, stroke: C.paperLight, strokeWidth: 9 }, stroke].map(
        (st, i) => (
          <g key={i}>
            <path d={`M${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} {...st} />
            <path
              d="M0 0 L-22 -11 M0 0 L-20 12"
              {...st}
              transform={`translate(${x2} ${y2}) rotate(${ang})`}
            />
          </g>
        ),
      )}
    </svg>
  );
};

// ---------- 5. Kişiselleştirme ----------
// TV 1500 px: menü videosu yaklaşık 0,76 ölçekte. Oklar videodaki öğelerin yerini gösterir.
const Custom: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={210}>
      <Eyebrow>Made for your café</Eyebrow>
      <Headline size={96} style={{ marginTop: 20 }}>
        Everything is <Em>yours</Em>
      </Headline>
    </Center>
    <TV width={1500} frame={peak(0)} style={{ left: 250, top: 500 }} />
    <Note size={46} rotate={-4} style={{ left: 1290, top: 380 }}>
      your logo & name
    </Note>
    <Pointer from={[1300, 450]} to={[1110, 575]} bend={-60} />
    <Note size={46} rotate={-3} style={{ left: 300, top: 390 }}>
      your photos
    </Note>
    <Pointer from={[470, 455]} to={[560, 640]} bend={50} />
    <Note size={46} rotate={-2} style={{ left: 560, top: 1395 }}>
      a featured item & price
    </Note>
    <Pointer from={[760, 1385]} to={[860, 1150]} bend={-50} />
    <Note size={46} rotate={-3} style={{ left: 1330, top: 1395 }}>
      your items & prices
    </Note>
    <Pointer from={[1500, 1385]} to={[1480, 1010]} bend={60} />
  </AbsoluteFill>
);

// ---------- Önizleme videosu (1440x1080) ----------
// TV'de üç menü ekranından birer kesit oynar, solda özellikler sırayla belirir, sonda marka kartı.
const CLIP = 90;
const CLIP_STARTS = [20, SCREEN + 30, SCREEN * 2 + 30];
const END = 75;
export const PREVIEW_DURATION = CLIP * CLIP_STARTS.length + END;
const FEATURES = [
  "Your menu, prices & photos",
  "Your logo and colors",
  "1–3 screens, seamless loop",
  "MP4 for any TV or USB stick",
];

const Preview: React.FC = () => {
  const f = useCurrentFrame();
  const endAt = CLIP * CLIP_STARTS.length;
  const endIn = interpolate(f, [endAt, endAt + 14], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Paper />
      <Brand size={50} style={{ left: 70, top: 64 }} />
      <div style={{ position: "absolute", left: 70, top: 190, width: 600 }}>
        <Eyebrow size={18}>For cafés & restaurants</Eyebrow>
        <Headline size={76} style={{ marginTop: 18 }}>
          Your menu,
          <br />
          on <Em>TV</Em>
        </Headline>
      </div>
      <div style={{ position: "absolute", left: 70, top: 470 }}>
        {FEATURES.map((t, i) => {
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
      {/* TV: üç kesit arka arkaya, kesitler arasında kısa siyah geçiş */}
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 330,
          transform: "rotate(1.5deg)",
        }}
      >
        {CLIP_STARTS.map((start, i) => (
          <Sequence
            key={i}
            from={i * CLIP}
            durationInFrames={i === CLIP_STARTS.length - 1 ? CLIP + END : CLIP}
            layout="none"
          >
            <Sequence from={-start} layout="none">
              <TV
                width={740}
                style={{ position: "absolute", left: 0, top: 0 }}
              />
            </Sequence>
          </Sequence>
        ))}
        <Tape w={140} h={40} rotate={-5} style={{ left: 300, top: -18 }} />
      </div>
      <Note size={40} rotate={-3} style={{ left: 760, top: 820 }}>
        made for your café, delivered as MP4
      </Note>
      {/* Bitiş kartı */}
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
            Made for <Em>your</Em> café.
          </Headline>
          <Eyebrow size={20} style={{ marginTop: 26 }}>
            KayaMade Studio
          </Eyebrow>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Freeze edilen kare kompozisyon süresinin içinde olmalı, yoksa 0. kareye düşer.
const still = { width: W, height: H, fps: 30, durationInFrames: SCREEN * 3 };
export const MenuEtsyComposition = () => (
  <Folder name="Etsy-Menu">
    <Composition
      id="MenuEtsyPreview"
      component={Preview}
      durationInFrames={PREVIEW_DURATION}
      fps={30}
      width={1440}
      height={1080}
    />
    <Composition id="MenuEtsy1Cover" component={Cover} {...still} />
    <Composition id="MenuEtsy2Screens" component={Screens} {...still} />
    <Composition id="MenuEtsy3HowItWorks" component={HowItWorks} {...still} />
    <Composition id="MenuEtsy4Colors" component={Colors} {...still} />
    <Composition id="MenuEtsy5Custom" component={Custom} {...still} />
  </Folder>
);
