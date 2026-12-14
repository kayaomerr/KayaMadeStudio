// Airbnb / kısa dönem kiralık ev için "karşılama & check-in" video şablonu.
// Etsy ürünü: dikey 1080x1920 (WhatsApp/telefon), açık sıcak tema, tüm yazılar props ile düzenlenebilir.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { z } from "zod";
import { FONT } from "../theme";

export const FPS = 30;
export const SCENE = 120; // her sahne 4 sn
const SCENE_COUNT = 7;
export const DURATION = SCENE * SCENE_COUNT;

// ---------- Düzenlenebilir veri ----------
export const checkinSchema = z.object({
  propertyName: z.string(),
  city: z.string(),
  hostName: z.string(),
  heroPhoto: z.string().describe("public/ içindeki dosya yolu, boşsa illüstrasyon"),
  address: z.string(),
  parking: z.string(),
  checkInTime: z.string(),
  lockboxCode: z.string(),
  keyNote: z.string(),
  wifiName: z.string(),
  wifiPassword: z.string(),
  rules: z
    .array(
      z.object({
        icon: z.enum(["smoke", "quiet", "pets", "party", "shoes", "trash", "guests", "house"]),
        text: z.string(),
      }),
    )
    .max(4),
  checkOutTime: z.string(),
  checkOutSteps: z.array(z.string()).max(4),
  hostPhone: z.string(),
  accent: z.string(),
  music: z.boolean(),
  musicVolume: z.number().min(0).max(1),
  labels: z.object({
    welcome: z.string(),
    arrival: z.string(),
    address: z.string(),
    from: z.string(),
    by: z.string(),
    step: z.string(),
    parking: z.string(),
    checkIn: z.string(),
    code: z.string(),
    wifi: z.string(),
    network: z.string(),
    password: z.string(),
    rules: z.string(),
    checkOut: z.string(),
    thanks: z.string(),
    contact: z.string(),
  }),
});

export type CheckinProps = z.infer<typeof checkinSchema>;

export const defaultCheckinProps: CheckinProps = {
  propertyName: "Olive Tree Cottage",
  city: "Asheville, NC",
  hostName: "Sarah & Mike",
  heroPhoto: "",
  address: "214 Maple Ridge Rd, Asheville",
  parking: "Park in the driveway, left side",
  checkInTime: "3:00 PM",
  lockboxCode: "4821",
  keyNote: "Lockbox is on the porch railing, right of the door",
  wifiName: "OliveCottage_Guest",
  wifiPassword: "welcome2026",
  rules: [
    { icon: "smoke", text: "No smoking indoors" },
    { icon: "quiet", text: "Quiet hours 10 PM – 8 AM" },
    { icon: "pets", text: "No pets, please" },
    { icon: "party", text: "No parties or events" },
  ],
  checkOutTime: "11:00 AM",
  checkOutSteps: ["Load the dishwasher", "Take out the trash", "Lock the door", "Put the key back in the lockbox"],
  hostPhone: "+1 (828) 555-0142",
  accent: "#D9734E",
  music: true,
  musicVolume: 0.55,
  labels: {
    welcome: "Welcome to",
    arrival: "Getting here",
    address: "Address",
    from: "From",
    by: "By",
    step: "STEP",
    parking: "Parking",
    checkIn: "Check-in",
    code: "Lockbox code",
    wifi: "Wi-Fi",
    network: "Network",
    password: "Password",
    rules: "House rules",
    checkOut: "Check-out",
    thanks: "Enjoy your stay!",
    contact: "Need anything? Text us",
  },
};

// ---------- Tema ----------
export const T = {
  bg: "#FBF6EF",
  bg2: "#F3EADF",
  card: "#FFFFFF",
  ink: "#2B2420",
  soft: "#7A6E66",
  line: "#E9DFD3",
  sage: "#8FA68A",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Sahne giriş/çıkış: yukarı kayarak gelir, sahne sonunda solar.
const useSceneIO = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: f, fps, config: { damping: 200 } });
  const exit = interpolate(f, [SCENE - 12, SCENE], [1, 0], clamp);
  return { f, fps, opacity: enter * exit, y: (1 - enter) * 60 + (1 - exit) * -40 };
};

const pop = (f: number, fps: number, delay: number) =>
  spring({ frame: f - delay, fps, config: { damping: 14, stiffness: 140 } });

// ---------- İkonlar ----------
export const Icon: React.FC<{ name: string; size?: number; color: string }> = ({ name, size = 72, color }) => {
  const p = { fill: "none", stroke: color, strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const paths: Record<string, React.ReactNode> = {
    house: (
      <>
        <path d="M8 30 L32 10 L56 30" {...p} />
        <path d="M14 26 V54 H50 V26" {...p} />
        <path d="M27 54 V40 H37 V54" {...p} />
      </>
    ),
    pin: (
      <>
        <path d="M32 56 C20 42 14 34 14 25 A18 18 0 0 1 50 25 C50 34 44 42 32 56 Z" {...p} />
        <circle cx="32" cy="25" r="6" {...p} />
      </>
    ),
    car: (
      <>
        <path d="M10 40 L15 26 H49 L54 40 V48 H10 Z" {...p} />
        <circle cx="20" cy="48" r="4" {...p} />
        <circle cx="44" cy="48" r="4" {...p} />
      </>
    ),
    key: (
      <>
        <circle cx="20" cy="32" r="10" {...p} />
        <path d="M30 32 H56 M48 32 V40 M54 32 V38" {...p} />
      </>
    ),
    wifi: (
      <>
        <path d="M8 26 A34 34 0 0 1 56 26" {...p} />
        <path d="M16 34 A22 22 0 0 1 48 34" {...p} />
        <path d="M24 42 A11 11 0 0 1 40 42" {...p} />
        <circle cx="32" cy="50" r="2.5" fill={color} />
      </>
    ),
    clock: (
      <>
        <circle cx="32" cy="32" r="22" {...p} />
        <path d="M32 20 V32 L40 38" {...p} />
      </>
    ),
    door: (
      <>
        <path d="M18 56 V10 H46 V56" {...p} />
        <path d="M10 56 H54" {...p} />
        <circle cx="39" cy="34" r="2.5" fill={color} />
      </>
    ),
    heart: <path d="M32 52 C14 40 10 30 10 23 A11 11 0 0 1 32 18 A11 11 0 0 1 54 23 C54 30 50 40 32 52 Z" {...p} />,
    smoke: (
      <>
        <path d="M10 40 H44 V48 H10 Z M48 40 V48 M54 40 V48" {...p} />
        <path d="M12 12 L52 52" {...p} />
      </>
    ),
    quiet: (
      <>
        <path d="M40 14 A20 20 0 1 0 50 40 A16 16 0 0 1 40 14 Z" {...p} />
        <path d="M44 14 H54 L44 24 H54" {...p} />
      </>
    ),
    pets: (
      <>
        <circle cx="20" cy="22" r="4" {...p} />
        <circle cx="32" cy="16" r="4" {...p} />
        <circle cx="44" cy="22" r="4" {...p} />
        <path d="M22 46 C22 36 28 30 32 30 C36 30 42 36 42 46 C42 52 22 52 22 46 Z" {...p} />
      </>
    ),
    party: (
      <>
        <path d="M12 54 L24 22 L44 42 Z" {...p} />
        <path d="M34 18 L38 10 M44 26 L54 22 M40 14 L48 12" {...p} />
      </>
    ),
    shoes: <path d="M8 44 V30 L22 30 L30 38 L52 40 A6 6 0 0 1 56 46 V48 H8 Z" {...p} />,
    trash: (
      <>
        <path d="M14 18 H50 M26 18 V12 H38 V18 M18 18 L21 54 H43 L46 18" {...p} />
      </>
    ),
    guests: (
      <>
        <circle cx="24" cy="22" r="8" {...p} />
        <path d="M10 52 C10 40 16 34 24 34 C32 34 38 40 38 52" {...p} />
        <circle cx="44" cy="24" r="6" {...p} />
        <path d="M42 34 C50 34 54 40 54 50" {...p} />
      </>
    ),
    check: <path d="M14 33 L27 46 L50 20" {...p} />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {paths[name]}
    </svg>
  );
};

// ---------- Ortak parçalar ----------
const Backdrop: React.FC<{ accent: string }> = ({ accent }) => {
  const f = useCurrentFrame();
  const drift = Math.sin(f / 90) * 30;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${T.bg} 0%, ${T.bg2} 100%)` }}>
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: accent,
          opacity: 0.08,
          top: -350 + drift,
          right: -380,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: T.sage,
          opacity: 0.1,
          bottom: -260 - drift,
          left: -300,
        }}
      />
    </AbsoluteFill>
  );
};

const Progress: React.FC<{ accent: string }> = ({ accent }) => {
  const f = useCurrentFrame();
  const active = Math.min(SCENE_COUNT - 1, Math.floor(f / SCENE));
  return (
    <div style={{ position: "absolute", top: 90, left: 90, right: 90, display: "flex", gap: 12 }}>
      {Array.from({ length: SCENE_COUNT }).map((_, i) => {
        const fill = i < active ? 1 : i === active ? interpolate(f % SCENE, [0, SCENE], [0, 1], clamp) : 0;
        return (
          <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: T.line, overflow: "hidden" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", background: accent }} />
          </div>
        );
      })}
    </div>
  );
};

const Header: React.FC<{ icon: string; title: string; accent: string; step: number; stepLabel: string }> = ({
  icon,
  title,
  accent,
  step,
  stepLabel,
}) => {
  const { f, fps } = useSceneIO();
  const s = pop(f, fps, 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div
        style={{
          width: 170,
          height: 170,
          borderRadius: 50,
          background: accent,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${s}) rotate(${(1 - s) * -20}deg)`,
          boxShadow: `0 24px 50px ${accent}55`,
        }}
      >
        <Icon name={icon} size={96} color="#fff" />
      </div>
      <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: accent }}>
        {stepLabel} {step}
      </div>
      <div style={{ fontSize: 92, fontWeight: 900, color: T.ink, textAlign: "center", lineHeight: 1.05 }}>{title}</div>
    </div>
  );
};

const Card: React.FC<{ children: React.ReactNode; delay?: number; style?: React.CSSProperties }> = ({
  children,
  delay = 8,
  style,
}) => {
  const { f, fps } = useSceneIO();
  const s = spring({ frame: f - delay, fps, config: { damping: 200 } });
  return (
    <div
      style={{
        background: T.card,
        borderRadius: 44,
        padding: "48px 56px",
        boxShadow: "0 20px 60px rgba(80,50,30,0.10)",
        border: `2px solid ${T.line}`,
        opacity: s,
        transform: `translateY(${(1 - s) * 50}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ---------- Metin sığdırma ----------
// Alıcının yazdığı metin uzunluğu belirsiz; yazı boyutu gerçek ölçüme göre küçültülür.
let measureCtx: CanvasRenderingContext2D | null = null;
const textWidth = (text: string, size: number, weight: number, family: string, letterSpacing = 0) => {
  if (typeof document === "undefined") return text.length * size * 0.6;
  measureCtx ??= document.createElement("canvas").getContext("2d");
  if (!measureCtx) return text.length * size * 0.6;
  measureCtx.font = `${weight} ${size}px ${family}`;
  return measureCtx.measureText(text).width + letterSpacing * text.length;
};

/** Tek satıra sığacak en büyük yazı boyutu (min ile sınırlı). */
const fitOneLine = (
  text: string,
  opts: { max: number; min: number; width: number; weight: number; family?: string; letterSpacing?: number },
) => {
  const w = textWidth(text, opts.max, opts.weight, opts.family ?? FONT, opts.letterSpacing);
  return Math.max(opts.min, Math.min(opts.max, Math.floor((opts.max * opts.width) / Math.max(1, w))));
};

/** En fazla `lines` satır sürecek şekilde küçültür (kaba tahmin: toplam genişlik / satır genişliği). */
const fitLines = (text: string, opts: { max: number; min: number; width: number; weight: number; lines: number }) => {
  const w = textWidth(text, opts.max, opts.weight, FONT) * 1.12; // kelime sarma payı
  const ratio = (opts.lines * opts.width) / Math.max(1, w);
  return ratio >= 1 ? opts.max : Math.max(opts.min, Math.floor(opts.max * Math.sqrt(ratio)));
};

const Row: React.FC<{
  icon: string;
  label: string;
  value: string;
  accent: string;
  big?: boolean;
  oneLine?: boolean;
}> = ({ icon, label, value, accent, big, oneLine }) => {
  const base = big ? 84 : 46;
  const size = oneLine
    ? fitOneLine(value, { max: base, min: 28, width: 640, weight: 900 })
    : fitLines(value, { max: base, min: 34, width: 640, weight: 900, lines: 3 });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
      <div
        style={{
          width: 110,
          height: 110,
          flexShrink: 0,
          borderRadius: 32,
          background: `${accent}18`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name={icon} size={64} color={accent} />
      </div>
      <div>
        <div style={{ fontSize: 30, fontWeight: 700, color: T.soft, letterSpacing: 1 }}>{label}</div>
        <div
          style={{
            fontSize: size,
            fontWeight: 900,
            color: T.ink,
            lineHeight: 1.15,
            wordBreak: oneLine ? "break-all" : "normal",
          }}
        >
          {value}
        </div>
      </div>
    </div>
  );
};

const SceneFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { opacity, y } = useSceneIO();
  return (
    <AbsoluteFill
      style={{
        padding: "220px 90px 160px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 70,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// ---------- Sahneler ----------
const WelcomeScene: React.FC<CheckinProps> = (p) => {
  const { f, fps } = useSceneIO();
  const s = pop(f, fps, 4);
  const zoom = interpolate(f, [0, SCENE], [1.08, 1], clamp);
  return (
    <SceneFrame>
      <div
        style={{
          height: 820,
          borderRadius: 60,
          overflow: "hidden",
          position: "relative",
          transform: `scale(${0.9 + s * 0.1})`,
          boxShadow: "0 30px 80px rgba(80,50,30,0.18)",
          background: `linear-gradient(160deg, ${p.accent} 0%, ${T.sage} 100%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {p.heroPhoto ? (
          <Img
            src={staticFile(p.heroPhoto)}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
          />
        ) : (
          <div style={{ transform: `scale(${zoom})` }}>
            <Icon name="house" size={380} color="rgba(255,255,255,0.9)" />
          </div>
        )}
      </div>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 48, fontWeight: 700, color: T.soft }}>{p.labels.welcome}</div>
        <div
          style={{
            fontSize: fitLines(p.propertyName, { max: 104, min: 60, width: 900, weight: 900, lines: 3 }),
            fontWeight: 900,
            color: T.ink,
            lineHeight: 1.05,
            marginTop: 12,
          }}
        >
          {p.propertyName}
        </div>
        <div style={{ fontSize: 44, fontWeight: 700, color: p.accent, marginTop: 24 }}>
          {p.city} · {p.hostName}
        </div>
      </div>
    </SceneFrame>
  );
};

const ArrivalScene: React.FC<CheckinProps> = (p) => (
  <SceneFrame>
    <Header icon="pin" title={p.labels.arrival} accent={p.accent} step={1} stepLabel={p.labels.step} />
    <Card style={{ display: "flex", flexDirection: "column", gap: 50 }}>
      <Row icon="pin" label={p.labels.address} value={p.address} accent={p.accent} />
      <div style={{ height: 2, background: T.line }} />
      <Row icon="car" label={p.labels.parking} value={p.parking} accent={p.accent} />
    </Card>
  </SceneFrame>
);

const CheckInScene: React.FC<CheckinProps> = (p) => {
  const { f, fps } = useSceneIO();
  return (
    <SceneFrame>
      <Header icon="key" title={p.labels.checkIn} accent={p.accent} step={2} stepLabel={p.labels.step} />
      <Card style={{ display: "flex", flexDirection: "column", gap: 44 }}>
        <Row icon="clock" label={p.labels.from} value={p.checkInTime} accent={p.accent} big />
        <div style={{ height: 2, background: T.line }} />
        {p.lockboxCode ? (
          <>
            <div style={{ fontSize: 30, fontWeight: 700, color: T.soft, letterSpacing: 1 }}>{p.labels.code}</div>
            <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
              {p.lockboxCode.split("").map((d, i) => {
                const s = pop(f, fps, 18 + i * 6);
                return (
                  <div
                    key={i}
                    style={{
                      width: Math.min(150, (780 - 22 * (p.lockboxCode.length - 1)) / p.lockboxCode.length),
                      height: 180,
                      borderRadius: 32,
                      background: T.bg,
                      border: `3px solid ${p.accent}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: p.lockboxCode.length > 4 ? 90 : 110,
                      fontWeight: 900,
                      color: T.ink,
                      transform: `scale(${s})`,
                    }}
                  >
                    {d}
                  </div>
                );
              })}
            </div>
          </>
        ) : null}
        <div style={{ fontSize: 38, fontWeight: 600, color: T.soft, textAlign: "center", lineHeight: 1.3 }}>
          {p.keyNote}
        </div>
      </Card>
    </SceneFrame>
  );
};

const WifiScene: React.FC<CheckinProps> = (p) => {
  const { f } = useSceneIO();
  const typed = Math.floor(interpolate(f, [30, 75], [0, p.wifiPassword.length], clamp));
  const caret = Math.floor(f / 10) % 2 === 0 && typed < p.wifiPassword.length;
  // Şifre asla satıra bölünmesin: misafir tireyi/boşluğu yanlış okuyabilir.
  const pwSize = fitOneLine(p.wifiPassword + "|", {
    max: 66,
    min: 26,
    width: 700,
    weight: 900,
    family: "monospace",
    letterSpacing: 2,
  });
  return (
    <SceneFrame>
      <Header icon="wifi" title={p.labels.wifi} accent={p.accent} step={3} stepLabel={p.labels.step} />
      <Card style={{ display: "flex", flexDirection: "column", gap: 50 }}>
        <Row icon="wifi" label={p.labels.network} value={p.wifiName} accent={p.accent} oneLine />
        <div style={{ height: 2, background: T.line }} />
        <div>
          <div style={{ fontSize: 30, fontWeight: 700, color: T.soft, letterSpacing: 1 }}>{p.labels.password}</div>
          <div
            style={{
              marginTop: 18,
              padding: "30px 40px",
              borderRadius: 28,
              background: T.bg,
              fontSize: pwSize,
              fontWeight: 900,
              color: T.ink,
              fontFamily: "monospace",
              whiteSpace: pwSize > 26 ? "nowrap" : "normal",
              wordBreak: "break-all",
              letterSpacing: 2,
            }}
          >
            {p.wifiPassword.slice(0, typed)}
            <span style={{ color: p.accent, opacity: caret ? 1 : 0 }}>|</span>
          </div>
        </div>
      </Card>
    </SceneFrame>
  );
};

const RulesScene: React.FC<CheckinProps> = (p) => {
  const { f, fps } = useSceneIO();
  // Kartlar aynı yazı boyutunu kullansın: en uzun kurala göre.
  const ruleSize = Math.min(
    40,
    ...p.rules.map((r) => fitLines(r.text, { max: 40, min: 30, width: 330, weight: 800, lines: 3 })),
  );
  return (
    <SceneFrame>
      <Header icon="house" title={p.labels.rules} accent={p.accent} step={4} stepLabel={p.labels.step} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
        {p.rules.map((r, i) => {
          const s = pop(f, fps, 12 + i * 7);
          return (
            <div
              key={i}
              style={{
                background: T.card,
                borderRadius: 40,
                padding: "44px 36px",
                border: `2px solid ${T.line}`,
                boxShadow: "0 16px 40px rgba(80,50,30,0.08)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 24,
                transform: `scale(${s})`,
              }}
            >
              <Icon name={r.icon} size={100} color={p.accent} />
              <div
                style={{
                  fontSize: ruleSize,
                  fontWeight: 800,
                  color: T.ink,
                  textAlign: "center",
                  lineHeight: 1.2,
                }}
              >
                {r.text}
              </div>
            </div>
          );
        })}
      </div>
    </SceneFrame>
  );
};

const CheckOutScene: React.FC<CheckinProps> = (p) => {
  const { f, fps } = useSceneIO();
  return (
    <SceneFrame>
      <Header icon="door" title={p.labels.checkOut} accent={p.accent} step={5} stepLabel={p.labels.step} />
      <Card style={{ display: "flex", flexDirection: "column", gap: 36 }}>
        <Row icon="clock" label={p.labels.by} value={p.checkOutTime} accent={p.accent} big />
        <div style={{ height: 2, background: T.line }} />
        {p.checkOutSteps.map((s, i) => {
          const done = pop(f, fps, 20 + i * 12);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 20,
                  border: `3px solid ${p.accent}`,
                  background: done > 0.5 ? p.accent : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <div style={{ transform: `scale(${done})` }}>
                  <Icon name="check" size={46} color="#fff" />
                </div>
              </div>
              <div
                style={{
                  fontSize: fitLines(s, { max: 42, min: 32, width: 700, weight: 700, lines: 2 }),
                  fontWeight: 700,
                  color: T.ink,
                }}
              >
                {s}
              </div>
            </div>
          );
        })}
      </Card>
    </SceneFrame>
  );
};

const ThanksScene: React.FC<CheckinProps> = (p) => {
  const { f, fps } = useSceneIO();
  const beat = 1 + Math.sin(f / 6) * 0.04;
  const s = pop(f, fps, 0);
  return (
    <SceneFrame>
      <div style={{ display: "flex", justifyContent: "center", transform: `scale(${s * beat})` }}>
        <Icon name="heart" size={300} color={p.accent} />
      </div>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 110, fontWeight: 900, color: T.ink, lineHeight: 1.05 }}>{p.labels.thanks}</div>
        <div style={{ fontSize: 46, fontWeight: 700, color: T.soft, marginTop: 40 }}>{p.labels.contact}</div>
        <div style={{ fontSize: 64, fontWeight: 900, color: p.accent, marginTop: 14 }}>{p.hostPhone}</div>
        <div style={{ fontSize: 44, fontWeight: 700, color: T.soft, marginTop: 40 }}>— {p.hostName}</div>
      </div>
    </SceneFrame>
  );
};

const SCENES = [WelcomeScene, ArrivalScene, CheckInScene, WifiScene, RulesScene, CheckOutScene, ThanksScene];

// ---------- Video ----------
export const CheckinVideo: React.FC<CheckinProps> = (props) => (
  <AbsoluteFill style={{ fontFamily: FONT, color: T.ink }}>
    <Backdrop accent={props.accent} />
    {SCENES.map((S, i) => (
      <Sequence key={i} from={i * SCENE} durationInFrames={SCENE} name={S.name}>
        <S {...props} />
      </Sequence>
    ))}
    <Progress accent={props.accent} />
    {props.music && (
      <Audio
        src={staticFile("airbnb-welcome-video/music.wav")}
        volume={(f) => props.musicVolume * interpolate(f, [0, 6, DURATION - 30, DURATION - 2], [0, 1, 1, 0], clamp)}
      />
    )}
  </AbsoluteFill>
);

export const CheckinComposition = () => (
  <Composition
    id="AirbnbCheckin"
    component={CheckinVideo}
    durationInFrames={DURATION}
    fps={FPS}
    width={1080}
    height={1920}
    schema={checkinSchema}
    defaultProps={defaultCheckinProps}
  />
);
