// KayaMade Studio marka parçaları: Etsy görsellerinde ortak kullanılır.
// K logosu, kâğıt zemin, bant, el yazısı not, ok ve başlık stilleri.
import React from "react";
import { AbsoluteFill } from "remotion";
import { HAND, SANS, SERIF } from "../theme";

export const C = {
  paper: "#F2EDE4",
  paperLight: "#F8F4EE",
  card: "#FBF9F5",
  ink: "#1C1A18",
  soft: "#6E675F",
  hair: "rgba(28,26,24,0.18)",
  tape: "rgba(226,214,190,0.82)",
};
export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// ---------- Marka ve el yapımı parçalar ----------
export const KMark: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      width: size,
      height: size,
      background: C.ink,
      borderRadius: size * 0.04,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: SANS,
      fontWeight: 700,
      fontSize: size * 0.62,
      color: C.paperLight,
      letterSpacing: "-0.02em",
      lineHeight: 1,
      paddingTop: size * 0.02,
      flexShrink: 0,
    }}
  >
    K
  </div>
);

export const Brand: React.FC<{
  size?: number;
  style?: React.CSSProperties;
}> = ({ size = 64, style }) => (
  <div
    style={{
      position: "absolute",
      display: "flex",
      alignItems: "center",
      gap: size * 0.3,
      ...style,
    }}
  >
    <KMark size={size} />
    <div
      style={{
        fontFamily: SERIF,
        fontWeight: 500,
        fontSize: size * 0.48,
        color: C.ink,
        lineHeight: 1,
      }}
    >
      KayaMade Studio
    </div>
  </div>
);

// Kâğıt zemin: hafif ışık, ince gren dokusu, kenarlarda gölge.
export const Paper: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at 50% 40%, ${C.paperLight} 0%, ${C.paper} 70%)`,
    }}
  >
    <svg
      width="100%"
      height="100%"
      style={{ position: "absolute", inset: 0, mixBlendMode: "multiply" }}
    >
      <filter id="paper-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves={3}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect
        width="100%"
        height="100%"
        filter="url(#paper-grain)"
        opacity={0.1}
      />
    </svg>
    <AbsoluteFill
      style={{ boxShadow: "inset 0 0 220px rgba(60,45,30,0.10)" }}
    />
  </AbsoluteFill>
);

// Kenarları yırtık kâğıt bant.
export const Tape: React.FC<{
  w?: number;
  h?: number;
  rotate?: number;
  style?: React.CSSProperties;
}> = ({ w = 170, h = 46, rotate = 0, style }) => (
  <div
    style={{
      position: "absolute",
      width: w,
      height: h,
      background: C.tape,
      transform: `rotate(${rotate}deg)`,
      clipPath:
        "polygon(0% 10%, 3% 0%, 6% 6%, 94% 3%, 97% 0%, 100% 12%, 98% 50%, 100% 90%, 96% 100%, 93% 95%, 5% 98%, 2% 100%, 0% 88%, 2% 48%)",
      boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
      zIndex: 5,
      ...style,
    }}
  />
);

// El yazısı not.
export const Note: React.FC<{
  children: React.ReactNode;
  size?: number;
  rotate?: number;
  style?: React.CSSProperties;
}> = ({ children, size = 48, rotate = -3, style }) => (
  <div
    style={{
      position: "absolute",
      fontFamily: HAND,
      fontWeight: 500,
      fontSize: size,
      color: C.ink,
      lineHeight: 1.05,
      transform: `rotate(${rotate}deg)`,
      ...style,
    }}
  >
    {children}
  </div>
);

// Elle çizilmiş kavisli ok. d: SVG yolu, ucun konumu ve yönü head ile verilir.
export const Arrow: React.FC<{
  w: number;
  h: number;
  d: string;
  head: [number, number, number]; // x, y, açı (derece)
  style?: React.CSSProperties;
}> = ({ w, h, d, head: [hx, hy, ha], style }) => (
  <svg
    width={w}
    height={h}
    style={{ position: "absolute", overflow: "visible", ...style }}
  >
    <path
      d={d}
      fill="none"
      stroke={C.ink}
      strokeWidth={3.2}
      strokeLinecap="round"
    />
    <g transform={`translate(${hx} ${hy}) rotate(${ha})`}>
      <path
        d="M0 0 L-22 -11 M0 0 L-20 12"
        fill="none"
        stroke={C.ink}
        strokeWidth={3.2}
        strokeLinecap="round"
      />
    </g>
  </svg>
);

export const Eyebrow: React.FC<{
  children: React.ReactNode;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, size = 24, style }) => (
  <div
    style={{
      fontFamily: SANS,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: "0.24em",
      textTransform: "uppercase",
      color: C.soft,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Headline: React.FC<{
  children: React.ReactNode;
  size: number;
  style?: React.CSSProperties;
}> = ({ children, size, style }) => (
  <div
    style={{
      fontFamily: SERIF,
      fontWeight: 500,
      fontSize: size,
      lineHeight: 1.02,
      letterSpacing: "-0.015em",
      color: C.ink,
      ...style,
    }}
  >
    {children}
  </div>
);
export const Em: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ fontStyle: "italic", fontWeight: 400 }}>{children}</span>
);

export const Sub: React.FC<{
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

// Koyu zeminli, büyük harfli bilgi etiketi: alıcının yanlış anlamaması gereken bilgiler için.
export const Pill: React.FC<{
  children: React.ReactNode;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, size = 26, style }) => (
  <div
    style={{
      display: "inline-block",
      fontFamily: SANS,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: "0.16em",
      textTransform: "uppercase",
      color: C.paperLight,
      background: C.ink,
      padding: `${size * 0.55}px ${size * 1.1}px ${size * 0.5}px`,
      borderRadius: 999,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Center: React.FC<{ top: number; children: React.ReactNode }> = ({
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

// Elle çizilmiş ok: from'dan to'ya kavisli çizgi, bend kavisin yana sapması (px).
export const Pointer: React.FC<{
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
      width={1}
      height={1}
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
