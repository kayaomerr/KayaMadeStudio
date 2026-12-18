// Frame TV sanatı Etsy ilanları: her set için 4 görsel (2000x1500).
// 1) oturma odasında TV mockup'ı, 2) setteki 4 tablo, 3) ikinci oda mockup'ı, 4) nasıl kullanılır.
// Kapakta önemli her şey ortadaki kare alanda (x 250–1750): Etsy küçük resmi kareye kırpar.
import React from "react";
import { AbsoluteFill, Composition, Folder } from "remotion";
import { Brand, C, Center, Em, Eyebrow, Headline, Paper, Pill } from "../lib/brand";
import { SERIF } from "../theme";
import { HowItWorks } from "../love-story-video/EtsyAssets";
import { ARTWORKS, ArtId, FH, FW, Painting } from "./FrameArt";

const W = 2000;
const H = 1500;

type SetId = "winter" | "boho" | "love" | "spring" | "coastal" | "moody";
export const SETS: Record<
  SetId,
  { name: string; arts: ArtId[]; wall: [string, string]; wall2: [string, string]; floor: string }
> = {
  winter: {
    name: "Winter",
    arts: ["winter-dawn", "winter-forest", "winter-lake", "winter-birch"],
    wall: ["#E4DED6", "#CFC7BC"],
    wall2: ["#C9CDCB", "#AEB4B2"],
    floor: "#B79F86",
  },
  boho: {
    name: "Neutral Boho",
    arts: ["boho-arches", "boho-hills", "boho-shapes", "boho-line"],
    wall: ["#EDE3D6", "#D8CAB7"],
    wall2: ["#D7D9CB", "#BFC2B1"],
    floor: "#A98B6E",
  },
  love: {
    name: "Valentine",
    arts: ["love-arches", "love-hills", "love-blooms", "love-scatter"],
    wall: ["#EFE2DC", "#DCC7BF"],
    wall2: ["#E5DDD3", "#CFC3B5"],
    floor: "#B39A82",
  },
  spring: {
    name: "Spring Floral",
    arts: ["spring-tulips", "spring-meadow", "spring-vase", "spring-blossom"],
    wall: ["#EEE8DE", "#DAD2C4"],
    wall2: ["#DCE2D6", "#C3CCBC"],
    floor: "#B49E85",
  },
  coastal: {
    name: "Coastal",
    arts: ["coastal-sunrise", "coastal-dunes", "coastal-sail", "coastal-waves"],
    wall: ["#E9E6DF", "#D3CEC4"],
    wall2: ["#D9DFE2", "#BEC8CD"],
    floor: "#B8A285",
  },
  moody: {
    name: "Moody",
    arts: ["moody-moon", "moody-peaks", "moody-leaves", "moody-forest"],
    wall: ["#D9D3C9", "#BDB5A8"],
    wall2: ["#5E6B63", "#48544D"],
    floor: "#8E7660",
  },
};

/** Tabloyu verilen genişliğe ölçekler. */
const Art: React.FC<{ id: ArtId; width: number }> = ({ id, width }) => {
  const k = width / FW;
  return (
    <div style={{ width, height: FH * k, overflow: "hidden", position: "relative" }}>
      <div style={{ width: FW, height: FH, transform: `scale(${k})`, transformOrigin: "0 0" }}>
        <Painting id={id} />
      </div>
    </div>
  );
};

/** İnce siyah çerçeveli TV. */
const TV: React.FC<{ id: ArtId; width: number; style?: React.CSSProperties }> = ({
  id,
  width,
  style,
}) => {
  const b = Math.round(width * 0.012);
  return (
    <div
      style={{
        position: "absolute",
        padding: b,
        background: "#1E1C1A",
        borderRadius: 4,
        boxShadow: "0 30px 60px rgba(40,28,18,0.28), 0 6px 14px rgba(40,28,18,0.2)",
        ...style,
      }}
    >
      <Art id={id} width={width - 2 * b} />
    </div>
  );
};

/** Kurumuş dallı seramik vazo. */
const Vase: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <svg
    style={{ position: "absolute", left: x - 160, top: y - 520, transform: "scale(0.7)", transformOrigin: "50% 100%" }}
    width={320}
    height={520}
  >
    {[
      "M160,380 C150,260 90,160 40,40",
      "M160,380 C170,250 200,140 230,20",
      "M160,380 C160,240 140,120 120,10",
      "M160,380 C180,280 260,200 300,120",
    ].map((d, i) => (
      <path key={i} d={d} stroke="#8A6F55" strokeWidth={4} fill="none" />
    ))}
    {Array.from({ length: 40 }, (_, i) => {
      const t = (i % 10) / 10;
      const branch = [
        [40, 40],
        [230, 20],
        [120, 10],
        [300, 120],
      ][i % 4];
      const px = 160 + (branch[0] - 160) * (0.4 + t * 0.6);
      const py = 380 + (branch[1] - 380) * (0.4 + t * 0.6);
      return <ellipse key={i} cx={px + 8} cy={py} rx={10} ry={5} fill="#C8B08F" opacity={0.85} />;
    })}
    <path d="M100,520 Q80,440 115,390 Q160,360 205,390 Q240,440 220,520 Z" fill={color} />
  </svg>
);

const Books: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x, top: y - 96 }}>
    {[
      ["#CDBBA4", 220, 30],
      ["#8F7B66", 200, 34],
      ["#E2D6C4", 230, 32],
    ].map(([c, w, h], i) => (
      <div key={i} style={{ width: w as number, height: h as number, background: c as string, marginLeft: i * 8, borderRadius: 2 }} />
    ))}
  </div>
);

/** Oturma odası: duvar, zemin, konsol, dekor ve duvarda TV. */
const Room: React.FC<{ id: ArtId; wall: [string, string]; floor: string; vase: string; flip?: boolean }> = ({
  id,
  wall,
  floor,
  vase,
  flip,
}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${wall[0]} 0%, ${wall[1]} 100%)` }} />
    {/* Pencereden düşen yumuşak ışık */}
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 60% 70% at ${flip ? "80%" : "20%"} 25%, rgba(255,250,240,0.45), transparent 70%)`,
      }}
    />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1260, bottom: 0, background: floor }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1250, height: 14, background: "#F4EEE6", opacity: 0.9 }} />
    <TV id={id} width={1160} style={{ left: 420, top: 300 }} />
    {/* Konsol */}
    <div
      style={{
        position: "absolute",
        left: 360,
        width: 1280,
        top: 1080,
        height: 120,
        background: "linear-gradient(180deg,#B48E6A,#9C7553)",
        borderRadius: 6,
        boxShadow: "0 20px 40px rgba(40,28,18,0.25)",
      }}
    />
    {[420, 1580].map((x) => (
      <div key={x} style={{ position: "absolute", left: x, top: 1200, width: 16, height: 70, background: "#6F5039" }} />
    ))}
    <Vase x={flip ? 1520 : 480} y={1080} color={vase} />
    <Books x={flip ? 420 : 1360} y={1080} />
    <div
      style={{
        position: "absolute",
        left: 300,
        width: 1400,
        top: 1262,
        height: 60,
        background: "radial-gradient(ellipse at 50% 0%, rgba(40,28,18,0.25), transparent 70%)",
      }}
    />
  </AbsoluteFill>
);

const Label: React.FC<{ set: SetId }> = ({ set }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 120,
      display: "flex",
      justifyContent: "center",
    }}
  >
    <Pill>{`${SETS[set].name} Frame TV Art · Set of 4 · 4K`}</Pill>
  </div>
);

const Cover: React.FC<{ set: SetId }> = ({ set }) => {
  const s = SETS[set];
  return (
    <AbsoluteFill>
      <Room id={s.arts[0]} wall={s.wall} floor={s.floor} vase="#E9E1D5" />
      <Label set={set} />
    </AbsoluteFill>
  );
};

const Room2: React.FC<{ set: SetId }> = ({ set }) => {
  const s = SETS[set];
  return (
    <AbsoluteFill>
      <Room id={s.arts[2]} wall={s.wall2} floor={s.floor} vase="#C9A88A" flip />
    </AbsoluteFill>
  );
};

const SetGrid: React.FC<{ set: SetId }> = ({ set }) => {
  const s = SETS[set];
  return (
    <AbsoluteFill>
      <Paper />
      <Brand style={{ left: 110, top: 96 }} />
      <Center top={200}>
        <Eyebrow>Instant download · 4 artworks</Eyebrow>
        <Headline size={100} style={{ marginTop: 20 }}>
          {s.name} <Em>Frame TV</Em> Art
        </Headline>
      </Center>
      {s.arts.map((id, i) => (
        <div
          key={id}
          style={{
            position: "absolute",
            left: 260 + (i % 2) * 760,
            top: 430 + Math.floor(i / 2) * 520,
          }}
        >
          <TV id={id} width={720} style={{ position: "relative" }} />
          <div
            style={{
              marginTop: 14,
              textAlign: "center",
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 38,
              color: C.ink,
            }}
          >
            {ARTWORKS[id].title}
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

const HowTo: React.FC = () => (
  <HowItWorks
    steps={[
      ["Download", "Right after purchase, download 4 JPG files from your Etsy account."],
      ["Send to your TV", "Open the SmartThings app, choose Art Mode and upload, or use a USB stick."],
      ["Enjoy", "Set the mat to none for full screen. Change the art with the seasons."],
    ]}
    note="3840×2160 4K JPG · 16:9 · for Samsung The Frame and any 16:9 screen"
  />
);

const still = { width: W, height: H, fps: 30, durationInFrames: 1 };
export const FrameEtsyComposition = () => (
  <Folder name="Etsy-FrameArt">
    {(Object.keys(SETS) as SetId[]).map((set) => (
      <React.Fragment key={set}>
        <Composition id={`FrameEtsy-${set}-1cover`} component={() => <Cover set={set} />} {...still} />
        <Composition id={`FrameEtsy-${set}-2set`} component={() => <SetGrid set={set} />} {...still} />
        <Composition id={`FrameEtsy-${set}-3room`} component={() => <Room2 set={set} />} {...still} />
      </React.Fragment>
    ))}
    <Composition id="FrameEtsy-howto" component={HowTo} {...still} />
  </Folder>
);
