// Etsy ilanı için tanıtım materyalleri: 12 sn önizleme videosu + 5 ürün görseli (4:3).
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
import { FONT } from "../theme";
import { CheckinProps, CheckinVideo, defaultCheckinProps, DURATION, Icon, SCENE, T } from "./CheckinVideo";
import LABELS from "./labels.json";

// İç içe kullanılan şablon kopyaları sessiz; önizlemenin müziği tek bir yerden çalar.
const SILENT: CheckinProps = { ...defaultCheckinProps, music: false };
const ACCENT = defaultCheckinProps.accent;

// Sahnelerin "en dolu" anı (giriş animasyonları bitmiş, çıkış başlamamış).
const SCENE_PEAK = [70, 75, 80, 95, 70, 95, 60];
const peak = (i: number) => i * SCENE + SCENE_PEAK[i];

// ---------- Telefon çerçevesi ----------
const Phone: React.FC<{
  height: number;
  props?: CheckinProps;
  frame?: number; // verilirse o kareye dondurulur
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ height, props = SILENT, frame, children, style }) => {
  const bezel = height * 0.022;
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
        borderRadius: height * 0.085,
        background: "#1F1B18",
        boxShadow: `0 ${height * 0.04}px ${height * 0.09}px rgba(60,35,20,0.28)`,
        flexShrink: 0,
        ...style,
      }}
    >
      <div
        style={{
          width: screenW,
          height: screenH,
          borderRadius: height * 0.068,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div style={{ width: 1080, height: 1920, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <AbsoluteFill>{frame === undefined ? content : <Freeze frame={frame}>{content}</Freeze>}</AbsoluteFill>
        </div>
      </div>
    </div>
  );
};

const Backdrop: React.FC = () => (
  <AbsoluteFill style={{ background: `linear-gradient(135deg, ${T.bg} 0%, ${T.bg2} 100%)` }}>
    <div
      style={{
        position: "absolute",
        width: "70%",
        aspectRatio: "1",
        borderRadius: "50%",
        background: ACCENT,
        opacity: 0.1,
        top: "-30%",
        right: "-20%",
      }}
    />
    <div
      style={{
        position: "absolute",
        width: "55%",
        aspectRatio: "1",
        borderRadius: "50%",
        background: T.sage,
        opacity: 0.12,
        bottom: "-35%",
        left: "-15%",
      }}
    />
  </AbsoluteFill>
);

const Pill: React.FC<{ children: React.ReactNode; size: number }> = ({ children, size }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: size * 0.4,
      padding: `${size * 0.45}px ${size * 0.9}px`,
      borderRadius: 999,
      background: "#fff",
      border: `2px solid ${T.line}`,
      fontSize: size,
      fontWeight: 800,
      color: T.ink,
    }}
  >
    {children}
  </div>
);

// ---------- 1) Önizleme videosu (1440x1080, 12 sn) ----------
const CLIP = 45; // her sahneden 1,5 sn
const CLIP_SKIP = 14; // sahnenin boş giriş anını atla
const PREVIEW_END = 45;
export const PREVIEW_DURATION = CLIP * 7 + PREVIEW_END;
const FEATURES = [
  ["house", "Your property & photo"],
  ["pin", "Address & parking"],
  ["key", "Check-in time & door code"],
  ["wifi", "Wi-Fi name & password"],
  ["guests", "Your house rules"],
  ["door", "Check-out checklist"],
  ["heart", "Your contact number"],
] as const;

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
  const phoneIn = spring({ frame: f - 4, fps, config: { damping: 18 } });
  const endIn = spring({ frame: f - CLIP * 7, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Backdrop />
      <AbsoluteFill style={{ padding: "0 90px", flexDirection: "row", alignItems: "center", gap: 90 }}>
        <div style={{ flex: 1, opacity: titleIn, transform: `translateY(${(1 - titleIn) * 40}px)` }}>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 5, color: ACCENT }}>FOR AIRBNB & VRBO HOSTS</div>
          <div style={{ fontSize: 92, fontWeight: 900, color: T.ink, lineHeight: 1.02, marginTop: 18 }}>
            Personalized check-in video
          </div>
          <div style={{ marginTop: 56, display: "flex", flexDirection: "column", gap: 22 }}>
            {FEATURES.map(([icon, text], i) => {
              const on = i <= active;
              const cur = i === active && f < CLIP * 7;
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    opacity: on ? 1 : 0.28,
                    transform: `translateX(${cur ? 14 : 0}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 58,
                      height: 58,
                      borderRadius: 18,
                      background: cur ? ACCENT : `${ACCENT}1F`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name={icon} size={36} color={cur ? "#fff" : ACCENT} />
                  </div>
                  <div style={{ fontSize: 38, fontWeight: cur ? 900 : 700, color: T.ink }}>{text}</div>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ transform: `translateY(${(1 - phoneIn) * 120}px) rotate(${(1 - phoneIn) * 6}deg)` }}>
          <Phone height={940}>
            <FastCheckin />
          </Phone>
        </div>
      </AbsoluteFill>
      <Audio
        src={staticFile("airbnb-welcome-video/music.wav")}
        volume={(fr) =>
          0.6 *
          interpolate(fr, [0, 6, PREVIEW_DURATION - 24, PREVIEW_DURATION - 1], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      {/* Kapanış kartı */}
      <AbsoluteFill
        style={{
          background: `${T.bg}F2`,
          opacity: endIn,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 36,
        }}
      >
        <div style={{ transform: `scale(${0.9 + endIn * 0.1})`, textAlign: "center" }}>
          <div style={{ fontSize: 96, fontWeight: 900, color: T.ink, lineHeight: 1.05 }}>
            Made for your home.
            <br />
            <span style={{ color: ACCENT }}>Delivered in 48h.</span>
          </div>
          <div style={{ display: "flex", gap: 20, justifyContent: "center", marginTop: 50 }}>
            <Pill size={34}>MP4 · 1080×1920</Pill>
            <Pill size={34}>5 colors</Pill>
            <Pill size={34}>5 languages</Pill>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 2) Ürün görselleri (2000x1500) ----------
const W = 2000;
const H = 1500;

const Cover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Backdrop />
    <AbsoluteFill style={{ padding: "0 120px", flexDirection: "row", alignItems: "center" }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: 7, color: ACCENT }}>PERSONALIZED</div>
        <div style={{ fontSize: 150, fontWeight: 900, color: T.ink, lineHeight: 0.98, marginTop: 20 }}>
          Airbnb
          <br />
          Welcome
          <br />
          Video
        </div>
        <div style={{ fontSize: 52, fontWeight: 700, color: T.soft, marginTop: 40, lineHeight: 1.3 }}>
          Check-in, Wi-Fi & house rules
          <br />
          your guests can't miss
        </div>
        <div style={{ display: "flex", gap: 20, marginTop: 56, flexWrap: "wrap" }}>
          <Pill size={36}>📱 Made for phones</Pill>
          <Pill size={36}>⏱ 30 sec MP4</Pill>
        </div>
      </div>
      <div style={{ position: "relative", width: 820, height: 1300 }}>
        <Phone
          height={1080}
          frame={peak(3)}
          style={{ position: "absolute", left: 0, top: 170, transform: "rotate(-7deg)" }}
        />
        <Phone height={1180} frame={peak(0)} style={{ position: "absolute", right: 0, top: 40 }} />
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

const SCENE_NAMES = ["Welcome", "Getting here", "Check-in", "Wi-Fi", "House rules", "Check-out", "Contact"];

const ScenesStrip: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Backdrop />
    <AbsoluteFill style={{ padding: "120px 50px", alignItems: "center", justifyContent: "center", gap: 110 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 100, fontWeight: 900, color: T.ink }}>What your guests see</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: T.soft, marginTop: 14 }}>
          7 clear steps, about 30 seconds
        </div>
      </div>
      <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
        {SCENE_NAMES.map((n, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
            <Phone height={430} frame={peak(i)} style={{ marginTop: i % 2 ? 50 : 0 }} />
            <div style={{ fontSize: 36, fontWeight: 800, color: T.ink }}>
              <span style={{ color: ACCENT }}>{i + 1}.</span> {n}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

const STEPS = [
  ["house", "Order & type your property name"],
  ["heart", "We message you a short form for your details"],
  ["check", "Get your MP4 in 48 hours + 1 free edit"],
] as const;

const HowItWorks: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Backdrop />
    <AbsoluteFill style={{ padding: "130px 130px", justifyContent: "space-between" }}>
      <div style={{ fontSize: 120, fontWeight: 900, color: T.ink, textAlign: "center" }}>How it works</div>
      <div style={{ display: "flex", gap: 60 }}>
        {STEPS.map(([icon, text], i) => (
          <div
            key={i}
            style={{
              flex: 1,
              background: "#fff",
              borderRadius: 60,
              border: `3px solid ${T.line}`,
              boxShadow: "0 30px 70px rgba(80,50,30,0.10)",
              padding: "80px 60px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 44,
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 190,
                height: 190,
                borderRadius: 56,
                background: ACCENT,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name={icon} size={110} color="#fff" />
            </div>
            <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 6, color: ACCENT }}>STEP {i + 1}</div>
            <div style={{ fontSize: 58, fontWeight: 900, color: T.ink, lineHeight: 1.2 }}>{text}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 46, fontWeight: 700, color: T.soft, textAlign: "center" }}>
        No apps, no editing. Just send it to your guests on WhatsApp, text or Airbnb messages.
      </div>
    </AbsoluteFill>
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
  title: string;
  subtitle: string;
  items: { label: string; props: CheckinProps; dot?: string }[];
  frame: number;
}> = ({ title, subtitle, items, frame }) => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Backdrop />
    <AbsoluteFill style={{ padding: "120px 60px", alignItems: "center", justifyContent: "center", gap: 110 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 110, fontWeight: 900, color: T.ink }}>{title}</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: T.soft, marginTop: 14 }}>{subtitle}</div>
      </div>
      <div style={{ display: "flex", gap: 36 }}>
        {items.map((it) => (
          <div key={it.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
            <Phone height={560} frame={frame} props={it.props} />
            <div
              style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 44, fontWeight: 800, color: T.ink }}
            >
              {it.dot && <div style={{ width: 36, height: 36, borderRadius: 18, background: it.dot }} />}
              {it.label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

const Colors: React.FC = () => (
  <PhoneGrid
    title="Pick your color"
    subtitle="5 ready palettes, or send us your brand color"
    frame={peak(2)}
    items={COLORS.map(([label, accent]) => ({ label, dot: accent, props: { ...SILENT, accent } }))}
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
    title="In your guests' language"
    subtitle="English, Spanish, French, German or Turkish"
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
    <Composition id="AirbnbEtsy1Cover" component={Cover} width={W} height={H} fps={30} durationInFrames={DURATION} />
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
    <Composition id="AirbnbEtsy4Colors" component={Colors} width={W} height={H} fps={30} durationInFrames={DURATION} />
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
