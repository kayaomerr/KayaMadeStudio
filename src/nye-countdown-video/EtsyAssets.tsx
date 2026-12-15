// Etsy ilanları için görseller (2000x1500). İlanlar: üç hazır indirme (Gold, Silver, Midnight)
// + kişiye özel sürüm. Önizleme videosu ayrı kompozisyon gerektirmez: NyeCountdown'ın son
// 10 saniye + gece yarısı aralığı --frames ile render edilir (bkz. package.json nye:etsy).
// Kapakta önemli her şey ortadaki kare alanda (x 250–1750): Etsy küçük resmi kareye kırpar.
import React from "react";
import { AbsoluteFill, Composition, Folder, Freeze } from "remotion";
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
  Sub,
  Tape,
} from "../lib/brand";
import { SANS, SERIF } from "../theme";
import {
  CELEB,
  CountdownVideo,
  defaultNye,
  FPS,
  NyeProps,
} from "./CountdownVideo";

const W = 2000;
const H = 1500;
const M = 60 * FPS; // 1 dakikalık sürümde gece yarısı karesi
const F = { waiting: 300, final: M - 4 * FPS + 12, midnight: M + 125 };

const TV: React.FC<{
  width: number;
  props?: Partial<NyeProps>;
  frame: number;
  style?: React.CSSProperties;
}> = ({ width, props, frame, style }) => {
  const bezel = Math.max(8, width * 0.012);
  const inner = width - bezel * 2;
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
            transform: `scale(${inner / 1920})`,
            transformOrigin: "0 0",
          }}
        >
          <Freeze frame={frame}>
            <CountdownVideo {...defaultNye} {...props} music={false} />
          </Freeze>
        </div>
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

const Label: React.FC<{
  left: number;
  top: number;
  width: number;
  children: React.ReactNode;
}> = ({ left, top, width, children }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width,
      textAlign: "center",
      fontFamily: SERIF,
      fontStyle: "italic",
      fontSize: 46,
      color: C.ink,
    }}
  >
    {children}
  </div>
);

// ---------- Kapaklar ----------
const THEME_NAME = { gold: "Gold", silver: "Silver", midnight: "Midnight" };
const Cover: React.FC<{ theme: NyeProps["theme"] }> = ({ theme }) => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>
        Instant download · {THEME_NAME[theme]} edition
      </Eyebrow>
      <Headline size={120} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        New Year&rsquo;s Eve <Em>Countdown</Em>
      </Headline>
      <Pill style={{ marginTop: 32 }}>
        1-minute & 3-minute videos for your TV
      </Pill>
    </Center>
    <TV
      width={1360}
      props={{ theme }}
      frame={F.midnight}
      style={{ left: 320, top: 570 }}
    />
    <Note size={50} rotate={-4} style={{ left: 1500, top: 1370 }}>
      press play at 11:59 PM!
    </Note>
  </AbsoluteFill>
);
const GoldCover = () => <Cover theme="gold" />;
const SilverCover = () => <Cover theme="silver" />;
const MidnightCover = () => <Cover theme="midnight" />;

const personal: Partial<NyeProps> = {
  theme: "midnight",
  name: "The Miller Family",
};
const PersonalCover: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>Personalized · for your party</Eyebrow>
      <Headline size={120} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        Your <Em>New Year</Em> Countdown
      </Headline>
      <Pill style={{ marginTop: 32 }}>
        Your family or business name on the TV
      </Pill>
    </Center>
    <TV
      width={1360}
      props={personal}
      frame={F.midnight}
      style={{ left: 320, top: 570 }}
    />
    <Note size={50} rotate={-4} style={{ left: 1480, top: 1370 }}>
      with music & fireworks
    </Note>
  </AbsoluteFill>
);

// ---------- Akış ----------
const Sequence3: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>What your guests see</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        From <Em>countdown</Em> to cheers
      </Headline>
    </Center>
    {[F.waiting, F.final, F.midnight].map((fr, i) => (
      <TV
        key={fr}
        width={560}
        frame={fr}
        style={{ left: 130 + i * 600, top: 640 }}
      />
    ))}
    <Label left={130} top={1000} width={560}>
      The countdown
    </Label>
    <Label left={730} top={1000} width={560}>
      The final 10 seconds
    </Label>
    <Label left={1330} top={1000} width={560}>
      Midnight!
    </Label>
    <Note
      size={46}
      rotate={-2}
      style={{ left: 0, right: 0, top: 1180, textAlign: "center" }}
    >
      fireworks, confetti & Auld Lang Syne right at midnight
    </Note>
  </AbsoluteFill>
);

// ---------- Temalar ----------
const Themes: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>Three editions</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Gold, <Em>silver</Em> or midnight
      </Headline>
    </Center>
    {(["gold", "silver", "midnight"] as const).map((theme, i) => (
      <React.Fragment key={theme}>
        <TV
          width={560}
          props={{ theme }}
          frame={F.midnight}
          style={{ left: 130 + i * 600, top: 640 }}
        />
        <Label left={130 + i * 600} top={1000} width={560}>
          {THEME_NAME[theme]}
        </Label>
      </React.Fragment>
    ))}
    <Note
      size={46}
      rotate={-2}
      style={{ left: 0, right: 0, top: 1180, textAlign: "center" }}
    >
      each edition is its own listing
    </Note>
  </AbsoluteFill>
);

// ---------- Nasıl çalışır ----------
const STEPS: [string, string][] = [
  [
    "Download",
    "Get both MP4 files from your Etsy purchases right after checkout.",
  ],
  [
    "Play on your TV",
    "Use a USB stick, a laptop with HDMI, or cast it from your phone.",
  ],
  [
    "Press play on time",
    "1-minute video at 11:59:00 PM, 3-minute video at 11:57:00 PM.",
  ],
];
const HowItWorks: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>How it works</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Ready in <Em>a minute</Em>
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
      Full HD 1920×1080 MP4 with music · works on any TV
    </Note>
  </AbsoluteFill>
);

// ---------- Kişiselleştirme ----------
// TV 760 px: video ölçeği ≈ 0,386. Oklar videodaki öğelerin yerini gösterir.
const Custom: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={210}>
      <Eyebrow>Made for your party</Eyebrow>
      <Headline size={96} style={{ marginTop: 20 }}>
        Your <Em>name</Em> on the screen
      </Headline>
      <Sub style={{ marginTop: 20 }}>
        A family, a couple, a bar or a company party.
      </Sub>
    </Center>
    <TV
      width={760}
      props={personal}
      frame={F.waiting}
      style={{ left: 170, top: 620 }}
    />
    <TV
      width={760}
      props={personal}
      frame={F.midnight}
      style={{ left: 1070, top: 620 }}
    />
    <Note size={44} rotate={-3} style={{ left: 200, top: 1130, width: 600 }}>
      your name in gold script
    </Note>
    <Pointer from={[330, 1120]} to={[470, 770]} bend={-40} />
    <Note size={44} rotate={3} style={{ left: 1180, top: 1130, width: 640 }}>
      your message & name at midnight
    </Note>
    <Pointer from={[1500, 1120]} to={[1560, 965]} bend={30} />
    <Note
      size={40}
      rotate={-2}
      style={{ left: 0, right: 0, top: 1320, textAlign: "center" }}
    >
      pick gold, silver or midnight · 1 or 3 minutes
    </Note>
  </AbsoluteFill>
);

const still = {
  width: W,
  height: H,
  fps: FPS,
  durationInFrames: (60 + CELEB) * FPS,
};
export const NyeEtsyComposition = () => (
  <Folder name="Etsy-NYE">
    <Composition id="NyeEtsyGoldCover" component={GoldCover} {...still} />
    <Composition id="NyeEtsySilverCover" component={SilverCover} {...still} />
    <Composition
      id="NyeEtsyMidnightCover"
      component={MidnightCover}
      {...still}
    />
    <Composition
      id="NyeEtsyPersonalCover"
      component={PersonalCover}
      {...still}
    />
    <Composition id="NyeEtsySequence" component={Sequence3} {...still} />
    <Composition id="NyeEtsyThemes" component={Themes} {...still} />
    <Composition id="NyeEtsyHowItWorks" component={HowItWorks} {...still} />
    <Composition id="NyeEtsyCustom" component={Custom} {...still} />
  </Folder>
);
