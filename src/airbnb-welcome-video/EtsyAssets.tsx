// Etsy ilanı için tanıtım materyalleri: 12 sn önizleme videosu + 5 ürün görseli (4:3).
// Stil: KayaMade Studio markası. Kâğıt dokusu, serif başlıklar, bant ve el yazısı notlar.
// Kapakta önemli her şey ortadaki kare alanda (x 250–1750): Etsy küçük resmi kareye kırpar.
import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Folder,
  Freeze,
  interpolate,
  Sequence,
  staticFile,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SANS, SERIF } from "../theme";
import {
  CheckinProps,
  CheckinVideo,
  defaultCheckinProps,
  DURATION,
  SCENE,
} from "./CheckinVideo";
import LABELS from "./labels.json";

// İç içe kullanılan şablon kopyaları sessiz; önizlemenin müziği tek bir yerden çalar.
const SILENT: CheckinProps = { ...defaultCheckinProps, music: false };

// Sahnelerin "en dolu" anı (giriş animasyonları bitmiş, çıkış başlamamış).
const SCENE_PEAK = [70, 75, 80, 95, 70, 95, 60];
const peak = (i: number) => i * SCENE + SCENE_PEAK[i];

import {
  Arrow,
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

// ---------- Telefon çerçevesi ----------
const Phone: React.FC<{
  height: number;
  props?: CheckinProps;
  frame?: number; // verilirse o kareye dondurulur
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ height, props = SILENT, frame, children, style }) => {
  const bezel = height * 0.02;
  const screenH = height - bezel * 2;
  const screenW = (screenH * 1080) / 1920;
  const scale = screenH / 1920;
  const content = children ?? <CheckinVideo {...props} />;
  return (
    <div
      style={{
        width: screenW + bezel * 2,
        height,
        padding: bezel,
        borderRadius: height * 0.08,
        background: C.ink,
        boxShadow: `0 ${height * 0.035}px ${height * 0.07}px rgba(40,30,20,0.22), 0 2px 5px rgba(0,0,0,0.18)`,
        flexShrink: 0,
        position: "relative",
        ...style,
      }}
    >
      <div
        style={{
          width: screenW,
          height: screenH,
          borderRadius: height * 0.065,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            width: 1080,
            height: 1920,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <AbsoluteFill>
            {frame === undefined ? (
              content
            ) : (
              <Freeze frame={frame}>{content}</Freeze>
            )}
          </AbsoluteFill>
        </div>
      </div>
    </div>
  );
};

// Bantla yapıştırılmış telefon.
const TapedPhone: React.FC<{
  height: number;
  frame?: number;
  props?: CheckinProps;
  rotate?: number;
  tapeRotate?: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  height,
  frame,
  props,
  rotate = 0,
  tapeRotate = -4,
  children,
  style,
}) => {
  const w = ((height - height * 0.04) * 1080) / 1920 + height * 0.04;
  const tw = Math.max(90, w * 0.42);
  return (
    <div
      style={{
        position: "relative",
        transform: `rotate(${rotate}deg)`,
        ...style,
      }}
    >
      <Phone height={height} frame={frame} props={props}>
        {children}
      </Phone>
      <Tape
        w={tw}
        h={tw * 0.27}
        rotate={tapeRotate}
        style={{ left: (w - tw) / 2, top: -tw * 0.12 }}
      />
    </div>
  );
};

// ---------- 1) Önizleme videosu (1440x1080, 12 sn) ----------
const CLIP = 45; // her sahneden 1,5 sn
const CLIP_SKIP = 14; // sahnenin boş giriş anını atla
const PREVIEW_END = 45;
export const PREVIEW_DURATION = CLIP * 7 + PREVIEW_END;
const FEATURES = [
  "Your property & photo",
  "Address & parking",
  "Check-in time & door code",
  "Wi-Fi name & password",
  "Your house rules",
  "Check-out checklist",
  "Your contact number",
];

// Şablonu hızlandırılmış oynatır: her sahnenin ilk 1,5 sn'si arka arkaya.
const FastCheckin: React.FC = () => (
  <>
    {FEATURES.map((_, i) => (
      <Sequence key={i} from={i * CLIP} durationInFrames={CLIP} layout="none">
        <Sequence from={-(i * SCENE + CLIP_SKIP)} layout="none">
          <CheckinVideo {...SILENT} />
        </Sequence>
      </Sequence>
    ))}
    <Sequence from={CLIP * 7} layout="none">
      <Freeze frame={peak(6)}>
        <CheckinVideo {...SILENT} />
      </Freeze>
    </Sequence>
  </>
);

const EtsyPreview: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = Math.min(6, Math.floor(f / CLIP));
  const titleIn = spring({ frame: f, fps, config: { damping: 200 } });
  const phoneIn = spring({ frame: f - 4, fps, config: { damping: 20 } });
  const endIn = spring({ frame: f - CLIP * 7, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill>
      <Paper />
      <Brand size={52} style={{ left: 80, top: 70, opacity: titleIn }} />
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 210,
          width: 700,
          opacity: titleIn,
          transform: `translateY(${(1 - titleIn) * 30}px)`,
        }}
      >
        <Eyebrow size={20}>For vacation rental hosts</Eyebrow>
        <Headline size={88} style={{ marginTop: 22 }}>
          Personalized
          <br />
          <Em>check-in</Em> video
        </Headline>
        <div style={{ marginTop: 52, borderTop: `1.5px solid ${C.hair}` }}>
          {FEATURES.map((text, i) => {
            const on = i <= active;
            const cur = i === active && f < CLIP * 7;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 26,
                  padding: "13px 0",
                  borderBottom: `1.5px solid ${C.hair}`,
                  opacity: on ? 1 : 0.3,
                  transform: `translateX(${cur ? 12 : 0}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: SERIF,
                    fontStyle: "italic",
                    fontSize: 30,
                    color: C.soft,
                    width: 40,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div
                  style={{
                    fontFamily: SANS,
                    fontWeight: cur ? 600 : 400,
                    fontSize: 30,
                    color: C.ink,
                  }}
                >
                  {text}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 130,
          top: 90,
          transform: `translateY(${(1 - phoneIn) * 120}px)`,
          opacity: Math.min(1, phoneIn * 2),
        }}
      >
        <TapedPhone height={900} rotate={2.5} tapeRotate={-5}>
          <FastCheckin />
        </TapedPhone>
      </div>
      <Audio
        src={staticFile("airbnb-welcome-video/music.wav")}
        volume={(fr) =>
          0.6 *
          interpolate(
            fr,
            [0, 6, PREVIEW_DURATION - 24, PREVIEW_DURATION - 1],
            [0, 1, 1, 0],
            clamp,
          )
        }
      />
      {/* Kapanış kartı */}
      <AbsoluteFill style={{ opacity: Math.min(1, endIn * 1.2) }}>
        <Paper />
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            transform: `translateY(${(1 - endIn) * 20}px)`,
          }}
        >
          <KMark size={110} />
          <Headline size={100} style={{ textAlign: "center", marginTop: 60 }}>
            Made for <Em>your</Em> home.
          </Headline>
          <Eyebrow size={22} style={{ marginTop: 40, color: C.ink }}>
            Personalized MP4 · 5 colors · 5 languages · Delivered in 48h
          </Eyebrow>
          <div
            style={{
              fontFamily: SERIF,
              fontSize: 34,
              color: C.soft,
              marginTop: 70,
            }}
          >
            KayaMade Studio
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 2) Ürün görselleri (2000x1500) ----------
const W = 2000;
const H = 1500;

const Cover: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <div style={{ position: "absolute", left: 300, top: 330, width: 700 }}>
      <Eyebrow size={26}>For vacation rental hosts</Eyebrow>
      <Headline size={128} style={{ marginTop: 34, lineHeight: 1 }}>
        Vacation
        <br />
        Rental
        <br />
        <Em>Welcome</Em>
        <br />
        Video
      </Headline>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 38,
          lineHeight: 1.4,
          color: C.soft,
          marginTop: 48,
        }}
      >
        A personalized check-in video
        <br />
        made for your home.
      </div>
      <div
        style={{
          marginTop: 50,
          paddingTop: 30,
          borderTop: `2px solid ${C.hair}`,
          width: 600,
        }}
      >
        <Eyebrow size={22} style={{ color: C.ink, whiteSpace: "nowrap" }}>
          Custom MP4 · 48h delivery
        </Eyebrow>
      </div>
    </div>
    <TapedPhone
      height={1180}
      frame={peak(2)}
      rotate={3}
      tapeRotate={-5}
      style={{ position: "absolute", left: 1030, top: 150 }}
    />
    <Note size={50} rotate={-4} style={{ left: 300, top: 1255 }}>
      door code, Wi-Fi & house rules
      <br />
      in one short video
    </Note>
    <Arrow
      w={180}
      h={90}
      d="M0 60 C 60 95, 130 80, 170 12"
      head={[170, 12, -60]}
      style={{ left: 845, top: 1240 }}
    />
  </AbsoluteFill>
);

const SCENE_NAMES = [
  "Welcome",
  "Getting here",
  "Check-in",
  "Wi-Fi",
  "House rules",
  "Check-out",
  "Contact",
];

const ScenesStrip: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <div
      style={{
        position: "absolute",
        top: 230,
        width: "100%",
        textAlign: "center",
      }}
    >
      <Eyebrow size={26}>Seven steps · about 30 seconds</Eyebrow>
      <Headline size={120} style={{ marginTop: 26 }}>
        What your guests <Em>see</Em>
      </Headline>
    </div>
    <div
      style={{
        position: "absolute",
        top: 640,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        gap: 24,
      }}
    >
      {SCENE_NAMES.map((n, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 30,
          }}
        >
          <TapedPhone
            height={410}
            frame={peak(i)}
            rotate={[-2, 1.5, -1, 2, -1.5, 1, -2][i]}
            tapeRotate={i % 2 ? 5 : -5}
            style={{ marginTop: i % 2 ? 46 : 0 }}
          />
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <span
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: 32,
                color: C.soft,
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <span
              style={{
                fontFamily: SANS,
                fontWeight: 500,
                fontSize: 30,
                color: C.ink,
              }}
            >
              {n}
            </span>
          </div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

const STEPS = [
  ["Place your order", "Pick your color and language at checkout."],
  ["Fill a short form", "Address, door code, Wi-Fi and house rules."],
  ["Get your video", "Your MP4 arrives within 48 hours, with 1 free edit."],
] as const;

const HowItWorks: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <div
      style={{
        position: "absolute",
        top: 230,
        width: "100%",
        textAlign: "center",
      }}
    >
      <Eyebrow size={26}>How it works</Eyebrow>
      <Headline size={120} style={{ marginTop: 26 }}>
        Three simple <Em>steps</Em>
      </Headline>
    </div>
    <div
      style={{
        position: "absolute",
        top: 600,
        left: 150,
        right: 150,
        display: "flex",
        gap: 70,
      }}
    >
      {STEPS.map(([title, text], i) => (
        <div
          key={i}
          style={{
            flex: 1,
            position: "relative",
            transform: `rotate(${[-1.6, 1.1, -0.8][i]}deg)`,
          }}
        >
          <Tape
            w={190}
            h={50}
            rotate={[-6, 4, -3][i]}
            style={{ left: "50%", marginLeft: -95, top: -26 }}
          />
          <div
            style={{
              background: C.card,
              height: 560,
              padding: "64px 60px",
              boxShadow:
                "0 24px 50px rgba(40,30,20,0.12), 0 2px 4px rgba(0,0,0,0.06)",
            }}
          >
            <div
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: 120,
                color: C.ink,
                lineHeight: 1,
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </div>
            <div
              style={{ height: 2, background: C.hair, margin: "34px 0 32px" }}
            />
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 500,
                fontSize: 54,
                color: C.ink,
                lineHeight: 1.1,
                minHeight: 120,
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
                marginTop: 18,
              }}
            >
              {text}
            </div>
          </div>
        </div>
      ))}
    </div>
    <Note
      size={54}
      rotate={-2}
      style={{ width: "100%", textAlign: "center", top: 1270 }}
    >
      No apps. Just send it to your guests by WhatsApp or text.
    </Note>
  </AbsoluteFill>
);

const COLORS = [
  ["Terracotta", "#D9734E"],
  ["Sage", "#6F8F6A"],
  ["Ocean Blue", "#3E7CB1"],
  ["Charcoal", "#3F4448"],
  ["Blush", "#D98A9A"],
] as const;

const PhoneGrid: React.FC<{
  eyebrow: string;
  title: React.ReactNode;
  note: string;
  items: { label: string; props: CheckinProps; dot?: string }[];
  frame: number;
}> = ({ eyebrow, title, note, items, frame }) => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <div
      style={{
        position: "absolute",
        top: 230,
        width: "100%",
        textAlign: "center",
      }}
    >
      <Eyebrow size={26}>{eyebrow}</Eyebrow>
      <Headline size={120} style={{ marginTop: 26 }}>
        {title}
      </Headline>
    </div>
    <div
      style={{
        position: "absolute",
        top: 590,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        gap: 48,
      }}
    >
      {items.map((it, i) => (
        <div
          key={it.label}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 34,
          }}
        >
          <TapedPhone
            height={540}
            frame={frame}
            props={it.props}
            rotate={[-1.5, 1, -0.5, 1.5, -1][i]}
            tapeRotate={i % 2 ? 5 : -5}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontFamily: SANS,
              fontWeight: 500,
              fontSize: 34,
              color: C.ink,
            }}
          >
            {it.dot && (
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  background: it.dot,
                }}
              />
            )}
            {it.label}
          </div>
        </div>
      ))}
    </div>
    <Note
      size={52}
      rotate={-2}
      style={{ width: "100%", textAlign: "center", top: 1310 }}
    >
      {note}
    </Note>
  </AbsoluteFill>
);

const Colors: React.FC = () => (
  <PhoneGrid
    eyebrow="Five palettes"
    title={
      <>
        Pick your <Em>color</Em>
      </>
    }
    note="or send us your brand color"
    frame={peak(2)}
    items={COLORS.map(([label, accent]) => ({
      label,
      dot: accent,
      props: { ...SILENT, accent },
    }))}
  />
);

const LANGS = [
  ["English", "en"],
  ["Español", "es"],
  ["Français", "fr"],
  ["Deutsch", "de"],
  ["Türkçe", "tr"],
] as const;

const Languages: React.FC = () => (
  <PhoneGrid
    eyebrow="Five languages"
    title={
      <>
        In your guests&apos; <Em>language</Em>
      </>
    }
    note="welcome every guest"
    frame={peak(3)}
    items={LANGS.map(([label, code]) => ({
      label,
      props: { ...SILENT, labels: LABELS[code] },
    }))}
  />
);

export const EtsyAssetsComposition = () => (
  <Folder name="Etsy-Airbnb">
    <Composition
      id="AirbnbEtsyPreview"
      component={EtsyPreview}
      durationInFrames={PREVIEW_DURATION}
      fps={30}
      width={1440}
      height={1080}
    />
    <Composition
      id="AirbnbEtsy1Cover"
      component={Cover}
      width={W}
      height={H}
      fps={30}
      durationInFrames={DURATION}
    />
    <Composition
      id="AirbnbEtsy2Scenes"
      component={ScenesStrip}
      width={W}
      height={H}
      fps={30}
      durationInFrames={DURATION}
    />
    <Composition
      id="AirbnbEtsy3HowItWorks"
      component={HowItWorks}
      width={W}
      height={H}
      fps={30}
      durationInFrames={DURATION}
    />
    <Composition
      id="AirbnbEtsy4Colors"
      component={Colors}
      width={W}
      height={H}
      fps={30}
      durationInFrames={DURATION}
    />
    <Composition
      id="AirbnbEtsy5Languages"
      component={Languages}
      width={W}
      height={H}
      fps={30}
      durationInFrames={DURATION}
    />
  </Folder>
);
