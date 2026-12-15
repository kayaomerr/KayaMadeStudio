// Love Story videosunun örnek "fotoğrafları": tamamen kodla çizilmiş, film tadında manzaralar.
// Gerçek kişi fotoğrafı kullanmadan önizleme ve Etsy görselleri üretmek için.
// npm run love:samples -> public/love-story-video/samples/<sahne>.jpg
import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  Folder,
} from "remotion";
import { z } from "zod";

const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const SCENES = {
  beach: [1600, 1200],
  city: [1200, 1600],
  lake: [1600, 1067],
  paris: [1200, 1600],
  dinner: [1400, 1400],
  snow: [1200, 1600],
  field: [1600, 1067],
  rain: [1200, 1600],
  balloons: [1600, 1200],
  desert: [1200, 1600],
  coast: [1600, 1067],
  sparklers: [1200, 1600],
} as const;
type Scene = keyof typeof SCENES;
const sceneSchema = z.object({
  scene: z.enum(Object.keys(SCENES) as [Scene, ...Scene[]]),
  // Sağdıç daveti örnekleri: çift yerine yan yana duran iki arkadaş.
  buddies: z.boolean().optional(),
});
const BuddiesCtx = React.createContext(false);

/** Gürültüden sırt çizgisi (dağ/tepe silüeti). */
const ridge = (
  w: number,
  h: number,
  base: number,
  amp: number,
  seed: number,
  rough = 1,
) => {
  const pts: string[] = [];
  for (let x = 0; x <= w; x += 10) {
    const u = x / w;
    const y =
      base -
      amp *
        (0.55 * Math.sin(u * 3.1 + seed) +
          0.3 * Math.sin(u * 7.3 + seed * 2) * rough +
          0.15 * Math.sin(u * 17 + seed * 3) * rough);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M0,${h} L${pts.join(" L")} L${w},${h} Z`;
};

/** Yan yana duran çift silüeti (x: ayak ortası, y: zemin, s: boy). */
const Couple: React.FC<{
  x: number;
  y: number;
  s: number;
  fill: string;
  hug?: boolean;
}> = ({ x, y, s, fill, hug }) => {
  const buddies = React.useContext(BuddiesCtx);
  const k = s / 200;
  const person = (dx: number, h: number, dress: boolean) => (
    <g transform={`translate(${dx} 0)`}>
      <ellipse cx={0} cy={-h + 13} rx={11} ry={13} />
      <path
        d={
          dress
            ? `M-13 ${-h + 30} Q0 ${-h + 24} 13 ${-h + 30} L16 ${-h * 0.45} L26 -4 L-26 -4 L-16 ${-h * 0.45} Z`
            : `M-17 ${-h + 30} Q0 ${-h + 22} 17 ${-h + 30} L15 ${-h * 0.48} L10 0 L2 0 L0 ${-h * 0.42} L-2 0 L-10 0 L-15 ${-h * 0.48} Z`
        }
      />
      {dress && (
        <path d={`M-6 -6 L-6 0 L-2 0 L-2 -6 Z M2 -6 L2 0 L6 0 L6 -6 Z`} />
      )}
    </g>
  );
  if (buddies)
    return (
      <g transform={`translate(${x} ${y}) scale(${k})`} fill={fill}>
        {person(-30, 196, false)}
        {person(30, 188, false)}
        {/* Omza atılmış kol */}
        <path d="M-14 -162 Q8 -176 30 -160 L30 -152 Q8 -166 -14 -152 Z" />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} fill={fill}>
      {person(hug ? -16 : -24, 196, false)}
      {person(hug ? 16 : 24, 178, true)}
      {/* Tutuşan eller / sarılma */}
      <path
        d={
          hug
            ? "M-6 -150 Q0 -140 8 -150 L8 -120 L-6 -120 Z"
            : "M-12 -98 Q0 -88 12 -98 L12 -90 Q0 -80 -12 -90 Z"
        }
      />
    </g>
  );
};

const Bokeh: React.FC<{
  w: number;
  h: number;
  n: number;
  colors: string[];
  y: [number, number];
  r: [number, number];
  seed: number;
  o?: number;
}> = ({ w, h, n, colors, y, r, seed, o = 0.5 }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, i) => {
      const rr = r[0] + rnd(i, seed + 2) * (r[1] - r[0]);
      return (
        <circle
          key={i}
          cx={rnd(i, seed) * w}
          cy={h * (y[0] + rnd(i, seed + 1) * (y[1] - y[0]))}
          r={rr}
          fill={colors[i % colors.length]}
          opacity={o * (0.4 + 0.6 * rnd(i, seed + 3))}
          filter="url(#soft)"
        />
      );
    })}
  </g>
);

const Sun: React.FC<{
  x: number;
  y: number;
  r: number;
  c: string;
  glow: number;
}> = ({ x, y, r, c, glow }) => (
  <g>
    <circle
      cx={x}
      cy={y}
      r={r * glow}
      fill={c}
      opacity={0.25}
      filter="url(#big)"
    />
    <circle
      cx={x}
      cy={y}
      r={r * 1.6}
      fill={c}
      opacity={0.5}
      filter="url(#mid)"
    />
    <circle cx={x} cy={y} r={r} fill="#FFF6DF" />
  </g>
);

const sky = (id: string, stops: [number, string][]) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    {stops.map(([o, c], i) => (
      <stop key={i} offset={o} stopColor={c} />
    ))}
  </linearGradient>
);

const Stars: React.FC<{ w: number; h: number; n: number; maxY: number }> = ({
  w,
  h,
  n,
  maxY,
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <circle
        key={i}
        cx={rnd(i, 5) * w}
        cy={rnd(i, 6) * h * maxY}
        r={0.6 + rnd(i, 7) ** 4 * 2.4}
        fill="#FFF8E8"
        opacity={0.35 + rnd(i, 8) * 0.65}
      />
    ))}
  </g>
);

const SceneArt: React.FC<{ scene: Scene; w: number; h: number }> = ({
  scene,
  w,
  h,
}) => {
  const sil = "#1B1210";
  switch (scene) {
    case "beach":
      return (
        <>
          <defs>
            {sky("s", [
              [0, "#3B3A64"],
              [0.35, "#B9607A"],
              [0.6, "#F2A267"],
              [0.66, "#FBD393"],
            ])}
          </defs>
          <rect width={w} height={h} fill="url(#s)" />
          <Sun x={w * 0.62} y={h * 0.6} r={70} c="#FFC877" glow={6} />
          <rect y={h * 0.64} width={w} height={h * 0.36} fill="#6E4A5A" />
          {Array.from({ length: 40 }, (_, i) => (
            <rect
              key={i}
              x={w * 0.62 - 40 - rnd(i, 3) * 160 + rnd(i, 4) * 280}
              y={h * 0.645 + i * 7}
              width={40 + rnd(i, 2) * 160}
              height={2.5}
              fill="#FFD9A0"
              opacity={0.75 - i * 0.016}
            />
          ))}
          <path d={ridge(w, h, h * 0.86, 30, 2, 0.3)} fill="#3A2830" />
          <Couple x={w * 0.36} y={h * 0.88} s={330} fill={sil} />
        </>
      );
    case "city":
      return (
        <>
          <defs>
            {sky("s", [
              [0, "#0D1124"],
              [0.6, "#2A2342"],
              [1, "#4D2E3B"],
            ])}
          </defs>
          <rect width={w} height={h} fill="url(#s)" />
          <Bokeh
            w={w}
            h={h}
            n={70}
            colors={["#FFB860", "#FF7F6A", "#FFE2A0", "#8FB5FF"]}
            y={[0.1, 0.75]}
            r={[18, 70]}
            seed={3}
            o={0.65}
          />
          <Couple x={w * 0.5} y={h} s={1150} fill="#0B0809" hug />
        </>
      );
    case "lake":
      return (
        <>
          <defs>
            {sky("s", [
              [0, "#8FA6C4"],
              [0.45, "#E8C5B0"],
              [0.5, "#F6DFC0"],
            ])}
          </defs>
          <rect width={w} height={h} fill="url(#s)" />
          <Sun x={w * 0.42} y={h * 0.47} r={40} c="#FFE3B0" glow={7} />
          <path
            d={ridge(w, h, h * 0.42, 120, 1.3)}
            fill="#7E8AA6"
            opacity={0.75}
          />
          <path d={ridge(w, h, h * 0.5, 70, 4.1)} fill="#4F5A73" />
          <g transform={`translate(0 ${h}) scale(1 -1)`} opacity={0.45}>
            <path d={ridge(w, h, h * 0.5, 70, 4.1)} fill="#4F5A73" />
          </g>
          <rect
            y={h * 0.5}
            width={w}
            height={h * 0.5}
            fill="#C9B6B0"
            opacity={0.35}
          />
          <path
            d={`M0 ${h * 0.86} Q${w * 0.3} ${h * 0.8} ${w * 0.55} ${h * 0.86} L${w * 0.55} ${h} L0 ${h} Z`}
            fill="#2A2A33"
          />
          <rect
            x={w * 0.12}
            y={h * 0.81}
            width={w * 0.34}
            height={10}
            fill="#3B3035"
          />
          <Couple x={w * 0.36} y={h * 0.815} s={230} fill="#201819" hug />
        </>
      );
    case "paris": {
      const ex = w * 0.6;
      const ey = h * 0.86;
      return (
        <>
          <defs>
            {sky("s", [
              [0, "#2F3768"],
              [0.45, "#9C6F93"],
              [0.8, "#F0B58E"],
            ])}
          </defs>
          <rect width={w} height={h} fill="url(#s)" />
          <Stars w={w} h={h} n={40} maxY={0.3} />
          <g fill="#241A24">
            <path
              d={`M${ex - 230} ${ey} Q${ex - 120} ${ey - 260} ${ex - 40} ${ey - 620} L${ex - 14} ${ey - 1120} L${ex} ${ey - 1250} L${ex + 14} ${ey - 1120} L${ex + 40} ${ey - 620} Q${ex + 120} ${ey - 260} ${ex + 230} ${ey} L${ex + 130} ${ey} Q${ex} ${ey - 220} ${ex - 130} ${ey} Z`}
            />
            <rect x={ex - 120} y={ey - 420} width={240} height={22} />
            <rect x={ex - 70} y={ey - 760} width={140} height={16} />
          </g>
          {Array.from({ length: 30 }, (_, i) => (
            <circle
              key={i}
              cx={ex - 120 + rnd(i, 9) * 240}
              cy={ey - rnd(i, 10) * 1100}
              r={3}
              fill="#FFE3A3"
              opacity={0.8}
              filter="url(#soft)"
            />
          ))}
          <path d={ridge(w, h, h * 0.9, 18, 3, 0.2)} fill="#150F15" />
          <Bokeh
            w={w}
            h={h}
            n={18}
            colors={["#FFC27A"]}
            y={[0.86, 0.95]}
            r={[6, 11]}
            seed={22}
            o={0.7}
          />
          <Couple x={w * 0.27} y={h * 0.985} s={560} fill="#0D090C" />
        </>
      );
    }
    case "dinner":
      return (
        <>
          <rect width={w} height={h} fill="#1E120D" />
          <Bokeh
            w={w}
            h={h}
            n={40}
            colors={["#FFB25A", "#FF8E4A", "#FFD898"]}
            y={[0.05, 0.55]}
            r={[30, 90]}
            seed={8}
            o={0.55}
          />
          <rect y={h * 0.62} width={w} height={h * 0.38} fill="#3A2218" />
          <rect
            y={h * 0.62}
            width={w}
            height={h * 0.38}
            fill="#F3E3C9"
            opacity={0.12}
          />
          {[0.35, 0.5, 0.65].map((u, i) => (
            <g key={i}>
              <rect
                x={w * u - 16}
                y={h * (0.44 + i * 0.02)}
                width={32}
                height={h * 0.2}
                fill="#F1E4CC"
              />
              <ellipse
                cx={w * u}
                cy={h * (0.44 + i * 0.02) - 30}
                rx={12}
                ry={28}
                fill="#FFD27A"
                filter="url(#soft)"
              />
              <ellipse
                cx={w * u}
                cy={h * (0.44 + i * 0.02) - 26}
                rx={6}
                ry={16}
                fill="#FFF5D8"
              />
              <circle
                cx={w * u}
                cy={h * (0.44 + i * 0.02) - 30}
                r={150}
                fill="#FFB860"
                opacity={0.18}
                filter="url(#big)"
              />
            </g>
          ))}
          {[0.22, 0.78].map((u, i) => (
            <g key={i} opacity={0.85}>
              <path
                d={`M${w * u - 50} ${h * 0.5} Q${w * u} ${h * 0.62} ${w * u + 50} ${h * 0.5} Z`}
                fill="#7A1E2C"
              />
              <path
                d={`M${w * u - 52} ${h * 0.5} Q${w * u} ${h * 0.64} ${w * u + 52} ${h * 0.5}`}
                stroke="#F6E9D6"
                strokeOpacity="0.5"
                strokeWidth="3"
                fill="none"
              />
              <rect
                x={w * u - 3}
                y={h * 0.57}
                width={6}
                height={h * 0.1}
                fill="#F6E9D6"
                opacity={0.5}
              />
              <ellipse
                cx={w * u}
                cy={h * 0.675}
                rx={40}
                ry={8}
                fill="#F6E9D6"
                opacity={0.45}
              />
            </g>
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              transform={`translate(${w * (0.15 + rnd(i, 30) * 0.7)} ${h * (0.75 + rnd(i, 31) * 0.2)}) rotate(${rnd(i, 32) * 360})`}
              d="M0 -14 C10 -10 10 8 0 14 C-10 8 -10 -10 0 -14Z"
              fill="#9E1F30"
              opacity={0.85}
            />
          ))}
        </>
      );
    case "snow":
      return (
        <>
          <defs>
            {sky("s", [
              [0, "#1C2238"],
              [0.7, "#3E4562"],
              [1, "#B6B4C4"],
            ])}
          </defs>
          <rect width={w} height={h} fill="url(#s)" />
          {[0.2, 0.55, 0.88].map((u, i) => (
            <g key={i}>
              <rect
                x={w * u - 6}
                y={h * (0.3 + i * 0.08)}
                width={12}
                height={h}
                fill="#141520"
              />
              <circle
                cx={w * u}
                cy={h * (0.3 + i * 0.08)}
                r={20}
                fill="#FFE1A0"
              />
              <circle
                cx={w * u}
                cy={h * (0.3 + i * 0.08)}
                r={220}
                fill="#FFC870"
                opacity={0.25}
                filter="url(#big)"
              />
            </g>
          ))}
          <path d={ridge(w, h, h * 0.84, 16, 1, 0.2)} fill="#E7E6EE" />
          <Couple x={w * 0.42} y={h * 0.86} s={520} fill="#120E12" hug />
          {Array.from({ length: 260 }, (_, i) => (
            <circle
              key={i}
              cx={rnd(i, 40) * w}
              cy={rnd(i, 41) * h}
              r={1 + rnd(i, 42) ** 3 * 7}
              fill="#FFFFFF"
              opacity={0.4 + rnd(i, 43) * 0.5}
              filter={rnd(i, 44) > 0.8 ? "url(#soft)" : undefined}
            />
          ))}
        </>
      );
    case "field":
      return (
        <>
          <defs>
            {sky("s", [
              [0, "#9C7FA0"],
              [0.45, "#F2B47E"],
              [0.62, "#FFDFA0"],
            ])}
          </defs>
          <rect width={w} height={h} fill="url(#s)" />
          <Sun x={w * 0.7} y={h * 0.6} r={55} c="#FFD089" glow={8} />
          <path
            d={ridge(w, h, h * 0.66, 30, 2.5, 0.4)}
            fill="#A0705A"
            opacity={0.7}
          />
          <path d={ridge(w, h, h * 0.74, 20, 5, 0.6)} fill="#6E4A33" />
          {Array.from({ length: 220 }, (_, i) => {
            const x = rnd(i, 50) * w;
            const y = h * (0.78 + rnd(i, 51) * 0.25);
            return (
              <path
                key={i}
                d={`M${x} ${h} Q${x + 8} ${y + 40} ${x + (rnd(i, 52) - 0.5) * 30} ${y}`}
                stroke="#4A2E1E"
                strokeWidth={2 + rnd(i, 53) * 2}
                fill="none"
                opacity={0.8}
              />
            );
          })}
          <Couple x={w * 0.42} y={h * 0.82} s={360} fill="#2A1A14" />
          <circle
            cx={w * 0.7}
            cy={h * 0.6}
            r={260}
            fill="#FFE2A8"
            opacity={0.25}
            filter="url(#big)"
          />
        </>
      );
    case "rain":
      return (
        <>
          <rect width={w} height={h} fill="#1C1A22" />
          <Bokeh
            w={w}
            h={h}
            n={60}
            colors={["#FFC779", "#FF9C6A", "#FFE8B8"]}
            y={[0.05, 0.9]}
            r={[22, 80]}
            seed={60}
            o={0.55}
          />
          <path
            d={`M0 ${h * 0.12} ${Array.from({ length: 13 }, (_, i) => `Q${(i + 0.5) * (w / 12)} ${h * 0.2} ${(i + 1) * (w / 12)} ${h * 0.12}`).join(" ")}`}
            stroke="#3B342E"
            strokeWidth={2}
            fill="none"
          />
          {Array.from({ length: 12 }, (_, i) => (
            <circle
              key={i}
              cx={(i + 0.5) * (w / 12)}
              cy={h * 0.165}
              r={10}
              fill="#FFE6A8"
              filter="url(#soft)"
            />
          ))}
          {Array.from({ length: 160 }, (_, i) => {
            const r = 3 + rnd(i, 70) ** 2 * 18;
            const x = rnd(i, 71) * w;
            const y = rnd(i, 72) * h;
            return (
              <g key={i} opacity={0.75}>
                <ellipse
                  cx={x}
                  cy={y}
                  rx={r}
                  ry={r * 1.15}
                  fill="#C9BFB8"
                  opacity={0.18}
                />
                <ellipse
                  cx={x - r * 0.3}
                  cy={y - r * 0.4}
                  rx={r * 0.35}
                  ry={r * 0.25}
                  fill="#FFFFFF"
                  opacity={0.7}
                />
                {rnd(i, 73) > 0.8 && (
                  <path
                    d={`M${x} ${y + r} L${x + 2} ${y + r + 40 + rnd(i, 74) * 120}`}
                    stroke="#E8E0D8"
                    strokeOpacity="0.25"
                    strokeWidth={r * 0.5}
                  />
                )}
              </g>
            );
          })}
        </>
      );
    case "balloons":
      return (
        <>
          <defs>
            {sky("s", [
              [0, "#7FA4C9"],
              [0.6, "#F2CBA6"],
              [1, "#F7D9B3"],
            ])}
          </defs>
          <rect width={w} height={h} fill="url(#s)" />
          <Sun x={w * 0.2} y={h * 0.72} r={45} c="#FFE0A6" glow={8} />
          <path
            d={ridge(w, h, h * 0.8, 60, 3.3)}
            fill="#9C8A90"
            opacity={0.6}
          />
          <path d={ridge(w, h, h * 0.88, 40, 6.1)} fill="#5E4E55" />
          {[
            [0.62, 0.32, 1, "#C8414E"],
            [0.4, 0.52, 0.55, "#E9A63F"],
            [0.82, 0.58, 0.45, "#3F6E9A"],
            [0.25, 0.28, 0.4, "#8E4A7E"],
            [0.92, 0.2, 0.3, "#D9774A"],
          ].map(([u, v, s, c], i) => (
            <g
              key={i}
              transform={`translate(${w * (u as number)} ${h * (v as number)}) scale(${s as number})`}
            >
              <path
                d="M0 -150 C110 -150 125 -40 70 40 C50 70 25 90 18 110 L-18 110 C-25 90 -50 70 -70 40 C-125 -40 -110 -150 0 -150Z"
                fill={c as string}
              />
              <path
                d="M0 -150 C40 -150 48 -40 22 40 L10 110 L-10 110 L-22 40 C-48 -40 -40 -150 0 -150Z"
                fill="#FFFFFF"
                opacity={0.18}
              />
              <path
                d="M0 -150 C110 -150 125 -40 70 40"
                stroke="#000"
                strokeOpacity="0.15"
                strokeWidth="18"
                fill="none"
              />
              <path
                d="M-16 110 L-14 140 M16 110 L14 140"
                stroke="#3A2A20"
                strokeWidth="3"
              />
              <rect
                x={-16}
                y={140}
                width={32}
                height={26}
                rx={4}
                fill="#5A3A24"
              />
            </g>
          ))}
        </>
      );
    case "desert":
      return (
        <>
          <defs>
            {sky("s", [
              [0, "#05071A"],
              [0.55, "#1A1E44"],
              [0.8, "#4A3A5E"],
              [0.86, "#9A6A6A"],
            ])}
          </defs>
          <rect width={w} height={h} fill="url(#s)" />
          <Stars w={w} h={h} n={600} maxY={0.82} />
          <path
            d={`M${-w * 0.2} ${h * 0.55} Q${w * 0.5} ${h * 0.05} ${w * 1.2} ${h * 0.3}`}
            stroke="#C9C4E8"
            strokeOpacity="0.16"
            strokeWidth={200}
            fill="none"
            filter="url(#big)"
          />
          <path d={ridge(w, h, h * 0.86, 40, 2, 0.3)} fill="#1A1218" />
          <path
            d={`M${w * 0.6} ${h * 0.86} L${w * 0.7} ${h * 0.75} L${w * 0.8} ${h * 0.86} Z`}
            fill="#FFB25E"
          />
          <path
            d={`M${w * 0.6} ${h * 0.86} L${w * 0.7} ${h * 0.75} L${w * 0.8} ${h * 0.86} Z`}
            fill="#FFD28A"
            opacity={0.6}
            filter="url(#mid)"
          />
          <circle
            cx={w * 0.7}
            cy={h * 0.83}
            r={260}
            fill="#FF9F4A"
            opacity={0.22}
            filter="url(#big)"
          />
          <Couple x={w * 0.36} y={h * 0.875} s={260} fill="#0C080B" hug />
        </>
      );
    case "coast":
      return (
        <>
          <defs>
            {sky("s", [
              [0, "#5A6E98"],
              [0.5, "#D79C93"],
              [0.62, "#F6CDA0"],
            ])}
          </defs>
          <rect width={w} height={h} fill="url(#s)" />
          <Sun x={w * 0.3} y={h * 0.6} r={48} c="#FFD7A0" glow={7} />
          <rect y={h * 0.62} width={w} height={h * 0.38} fill="#6A6A88" />
          <rect
            y={h * 0.62}
            width={w}
            height={h * 0.38}
            fill="#F6CDA0"
            opacity={0.18}
          />
          <path
            d={`M${w * 0.55} ${h} L${w * 0.62} ${h * 0.66} Q${w * 0.8} ${h * 0.58} ${w} ${h * 0.6} L${w} ${h} Z`}
            fill="#2C2330"
          />
          <g fill="#2C2330">
            <path
              d={`M${w * 0.78} ${h * 0.6} L${w * 0.795} ${h * 0.3} L${w * 0.825} ${h * 0.3} L${w * 0.84} ${h * 0.6} Z`}
            />
            <rect
              x={w * 0.79}
              y={h * 0.26}
              width={w * 0.04}
              height={h * 0.05}
            />
          </g>
          <rect
            x={w * 0.795}
            y={h * 0.27}
            width={w * 0.03}
            height={h * 0.03}
            fill="#FFF0C0"
          />
          <path
            d={`M${w * 0.81} ${h * 0.285} L${w * 0.2} ${h * 0.2} L${w * 0.2} ${h * 0.37} Z`}
            fill="#FFF3D0"
            opacity={0.18}
            filter="url(#mid)"
          />
          <Couple x={w * 0.66} y={h * 0.68} s={170} fill="#120C12" hug />
        </>
      );
    case "sparklers":
      return (
        <>
          <rect width={w} height={h} fill="#0B0912" />
          <Bokeh
            w={w}
            h={h}
            n={40}
            colors={["#FFB76A", "#FFE3A6"]}
            y={[0.6, 1]}
            r={[20, 60]}
            seed={90}
            o={0.35}
          />
          {(() => {
            const cx = w * 0.5;
            const cy = h * 0.4;
            const sc = w * 0.36;
            const heart = Array.from({ length: 160 }, (_, i) => {
              const a = (i / 160) * Math.PI * 2;
              const x = 16 * Math.sin(a) ** 3;
              const y = -(
                13 * Math.cos(a) -
                5 * Math.cos(2 * a) -
                2 * Math.cos(3 * a) -
                Math.cos(4 * a)
              );
              return `${(cx + (x / 16) * sc).toFixed(1)},${(cy + (y / 16) * sc).toFixed(1)}`;
            }).join(" L");
            return (
              <g>
                <path
                  d={`M${heart} Z`}
                  stroke="#FFB45A"
                  strokeWidth={30}
                  fill="none"
                  opacity={0.45}
                  filter="url(#mid)"
                />
                <path
                  d={`M${heart} Z`}
                  stroke="#FFF2C8"
                  strokeWidth={6}
                  fill="none"
                />
                {Array.from({ length: 120 }, (_, i) => {
                  const a = rnd(i, 80) * Math.PI * 2;
                  const r = 20 + rnd(i, 81) * 80;
                  const x0 = cx + Math.cos(a) * sc * 0.9;
                  const y0 = cy + Math.sin(a) * sc * 0.8;
                  return (
                    <path
                      key={i}
                      d={`M${x0} ${y0} l${Math.cos(a) * r} ${Math.sin(a) * r}`}
                      stroke="#FFE9B0"
                      strokeWidth={1.6}
                      opacity={0.6}
                    />
                  );
                })}
              </g>
            );
          })()}
          <g fill="#05040A">
            <path
              d={`M${w * 0.2} ${h} L${w * 0.28} ${h * 0.82} L${w * 0.36} ${h * 0.84} L${w * 0.4} ${h} Z`}
            />
            <path
              d={`M${w * 0.8} ${h} L${w * 0.72} ${h * 0.82} L${w * 0.64} ${h * 0.84} L${w * 0.6} ${h} Z`}
            />
          </g>
        </>
      );
  }
};

export const SamplePhoto: React.FC<z.infer<typeof sceneSchema>> = ({
  scene,
  buddies = false,
}) => {
  const [w, h] = SCENES[scene];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <filter id="mid" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
          <filter id="big" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="60" />
          </filter>
          <filter id="grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves="2"
              seed="7"
            />
            <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.16 0" />
          </filter>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.45" />
          </radialGradient>
        </defs>
        <g style={{ filter: "blur(0.6px)" }}>
          <BuddiesCtx.Provider value={buddies}>
            <SceneArt scene={scene} w={w} h={h} />
          </BuddiesCtx.Provider>
        </g>
        <rect width={w} height={h} fill="url(#vig)" />
        <rect width={w} height={h} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

const calc: CalculateMetadataFunction<z.infer<typeof sceneSchema>> = ({
  props,
}) => ({
  width: SCENES[props.scene][0],
  height: SCENES[props.scene][1],
});

export const LoveSamplesComposition = () => (
  <Folder name="Love-Samples">
    <Composition
      id="LoveSamplePhoto"
      component={SamplePhoto}
      durationInFrames={1}
      fps={30}
      width={1600}
      height={1200}
      schema={sceneSchema}
      defaultProps={{ scene: "beach" as Scene }}
      calculateMetadata={calc}
    />
  </Folder>
);
