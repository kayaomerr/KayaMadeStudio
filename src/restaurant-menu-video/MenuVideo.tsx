// Kafe / restoran TV menü videosu (1920x1080, kesintisiz döngü). Koyu, sıcak tarz.
// Solda büyük ürün fotoğrafı ve öne çıkan ürün kartı, sağda menü listesi.
// Menü 1-3 ekrana bölünür; her ekran SCREEN kare görünür, ekranlar yumuşak geçişle değişir.
// Son ekrandan ilk ekrana geçiş, videonun ilk karesiyle birebir aynı yerde biter: TV'de
// video başa sardığında zıplama olmaz. Bütün hareketler (ışık, rozet) bu döngüye uyar.
import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  Folder,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { z } from "zod";
import { fitOneLine, textWidth, useFontsReady } from "../lib/fitText";
import { editorialFontsLoaded, SANS, SERIF } from "../theme";

export const FPS = 30;
export const SCREEN = 8 * FPS; // her ekran 8 sn
const FADE = 24; // geçiş süresi (kare)
const W = 1920;
const H = 1080;

const ICONS = ["cup", "tea", "croissant", "cake", "toast", "glass"] as const;

const itemSchema = z.object({
  name: z.string(),
  desc: z.string().optional(),
  tag: z.string().optional(), // "New", "Vegan" gibi küçük etiket
  price: z.string(),
});

export const menuSchema = z.object({
  businessName: z.string(),
  tagline: z.string(),
  logo: z.string(), // public/ altındaki yol; boşsa baş harflerden amblem çizilir
  accent: z.string(),
  currency: z.string(),
  currencyAfter: z.boolean(), // "4,50 €" gibi sembol sonra mı
  note: z.string(),
  priceLabel: z.string(), // rozetteki fiyatın üstündeki küçük yazı ("ONLY", "SADECE"); boş olabilir
  screens: z
    .array(
      z.object({
        title: z.string(),
        icon: z.enum(ICONS), // fotoğraf yoksa kullanılan çizim
        photo: z.string(), // public/ altındaki yol
        featured: z.object({
          label: z.string(), // "Most loved" gibi
          name: z.string(),
          desc: z.string(),
          price: z.string(),
        }),
        items: z.array(itemSchema).max(8),
      }),
    )
    .min(1)
    .max(3),
});
export type MenuProps = z.infer<typeof menuSchema>;

const S = "restaurant-menu-video/samples";
export const defaultMenuProps: MenuProps = {
  businessName: "Little Fern Coffee",
  tagline: "Specialty coffee · Baked every morning",
  logo: "",
  accent: "#D9A066",
  currency: "$",
  currencyAfter: false,
  note: "Oat, almond & soy milk +0.75 · Extra shot +1.00",
  priceLabel: "Only",
  screens: [
    {
      title: "Coffee",
      icon: "cup",
      photo: `${S}/cappuccino.jpg`,
      featured: {
        label: "Most loved",
        name: "House Cappuccino",
        desc: "Our signature blend, silky foam",
        price: "4.25",
      },
      items: [
        { name: "Espresso", desc: "Double shot, house blend", price: "3.00" },
        { name: "Americano", desc: "Espresso & hot water", price: "3.50" },
        { name: "Cappuccino", desc: "Espresso, milk & foam", price: "4.25" },
        { name: "Flat White", desc: "Velvety microfoam", price: "4.50" },
        { name: "Caffè Latte", desc: "Smooth & milky", price: "4.50" },
        { name: "Mocha", desc: "Dark chocolate & espresso", price: "5.00" },
        {
          name: "Cold Brew",
          desc: "Steeped for 18 hours",
          tag: "New",
          price: "4.75",
        },
      ],
    },
    {
      title: "Tea & More",
      icon: "tea",
      photo: `${S}/matcha.jpg`,
      featured: {
        label: "Barista's pick",
        name: "Matcha Latte",
        desc: "Ceremonial grade, oat milk",
        price: "5.25",
      },
      items: [
        { name: "Chai Latte", desc: "Spiced black tea & milk", price: "4.50" },
        { name: "Matcha Latte", desc: "Ceremonial grade", price: "5.25" },
        { name: "Iced Latte", desc: "Double shot over ice", price: "4.75" },
        { name: "Hot Chocolate", desc: "With whipped cream", price: "4.25" },
        { name: "English Breakfast", desc: "Loose leaf pot", price: "3.25" },
        {
          name: "Fresh Lemonade",
          desc: "Mint & lime",
          tag: "Seasonal",
          price: "4.00",
        },
      ],
    },
    {
      title: "Bakery",
      icon: "croissant",
      photo: `${S}/croissant.jpg`,
      featured: {
        label: "Fresh at 7 am",
        name: "Butter Croissant",
        desc: "Baked in-house every morning",
        price: "3.50",
      },
      items: [
        {
          name: "Butter Croissant",
          desc: "Flaky, French butter",
          price: "3.50",
        },
        {
          name: "Almond Croissant",
          desc: "Frangipane & toasted almonds",
          price: "4.25",
        },
        { name: "Cinnamon Roll", desc: "Cream cheese glaze", price: "4.50" },
        { name: "Chocolate Cake", desc: "Slice, dark ganache", price: "5.50" },
        { name: "Banana Bread", desc: "With salted butter", price: "3.75" },
        {
          name: "Avocado Toast",
          desc: "Sourdough, chili flakes, lime",
          tag: "Vegan",
          price: "9.50",
        },
      ],
    },
  ],
};

export const menuDuration = (p: MenuProps) => p.screens.length * SCREEN;

const C = {
  bg: "#16100C",
  bg2: "#221813",
  cream: "#F3E9DC",
  soft: "#A8998A",
  hair: "rgba(243,233,220,0.16)",
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const money = (p: MenuProps, price: string) =>
  p.currencyAfter ? `${price} ${p.currency}` : `${p.currency}${price}`;

// "Little Fern Coffee" -> "LF"; tek kelimede ilk iki harf.
const SKIP = new Set([
  "the",
  "a",
  "an",
  "&",
  "and",
  "de",
  "la",
  "le",
  "du",
  "cafe",
  "café",
  "coffee",
]);
const initials = (name: string) => {
  const words = name.split(/\s+/).filter(Boolean);
  const main = words.filter((w) => !SKIP.has(w.toLowerCase()));
  const use = main.length ? main : words;
  if (use.length === 1) return use[0].slice(0, 2).toUpperCase();
  return (use[0][0] + use[1][0]).toUpperCase();
};

// ---------- Çizimler (fotoğraf yoksa) ----------
const Illustration: React.FC<{
  icon: (typeof ICONS)[number];
  accent: string;
  t: number;
}> = ({ icon, accent, t }) => {
  const s = {
    fill: "none",
    stroke: C.cream,
    strokeWidth: 4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  const a = { ...s, stroke: accent };
  // Buhar: 60 karelik döngüyle yükselip kaybolan dalgalı çizgiler.
  const steam = (x: number, delay: number) => {
    const k = ((t + delay) % 60) / 60;
    return (
      <path
        d={`M${x} 70 q -10 -12 0 -24 q 10 -12 0 -24`}
        {...a}
        strokeWidth={4}
        opacity={Math.sin(k * Math.PI) * 0.9}
        transform={`translate(0 ${-k * 18})`}
      />
    );
  };
  const hot = icon === "cup" || icon === "tea";
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%">
      {hot && (
        <>
          {steam(84, 0)}
          {steam(100, 20)}
          {steam(116, 40)}
        </>
      )}
      {icon === "cup" && (
        <>
          <path
            d="M52 88 H148 V118 a40 40 0 0 1 -40 40 H92 a40 40 0 0 1 -40 -40 Z"
            {...s}
          />
          <path d="M148 98 h8 a14 14 0 0 1 0 28 h-10" {...s} />
          <path d="M34 168 H166" {...s} />
          <path d="M66 104 H134" {...a} strokeWidth={3} />
        </>
      )}
      {icon === "tea" && (
        <>
          <path
            d="M56 92 H144 L136 150 a12 12 0 0 1 -12 10 H76 a12 12 0 0 1 -12 -10 Z"
            {...s}
          />
          <path d="M144 104 h6 a12 12 0 0 1 0 24 h-10" {...s} />
          <path d="M100 92 V122" {...a} strokeWidth={2.5} />
          <rect
            x={92}
            y={122}
            width={16}
            height={18}
            rx={2}
            {...a}
            strokeWidth={3}
          />
          <path d="M40 170 H160" {...s} />
        </>
      )}
      {icon === "croissant" && (
        <>
          {/* Hilal gövde, uçlar aşağı kıvrık; turuncu çizgiler katmanları gösterir. */}
          <path
            d="M28 150 C 30 60, 170 60, 172 150 C 160 146, 150 140, 138 140 C 126 135, 114 134, 100 134 C 86 134, 74 135, 62 140 C 50 140, 40 146, 28 150 Z"
            {...s}
          />
          <path d="M60 106 Q 66 122 63 138" {...a} strokeWidth={3} />
          <path d="M80 93 Q 85 112 82 134" {...a} strokeWidth={3} />
          <path d="M100 89 V 132" {...a} strokeWidth={3} />
          <path d="M120 93 Q 115 112 118 134" {...a} strokeWidth={3} />
          <path d="M140 106 Q 134 122 137 138" {...a} strokeWidth={3} />
          <path d="M40 170 H160" {...s} />
        </>
      )}
      {icon === "cake" && (
        <>
          <path d="M40 150 L160 150 L160 104 L40 124 Z" {...s} />
          <path d="M40 124 L120 70 L160 104" {...s} />
          <path d="M40 138 L160 126" {...a} strokeWidth={3} />
          <circle cx={122} cy={58} r={10} {...a} />
          <path d="M126 48 q 6 -10 14 -10" {...s} strokeWidth={3} />
          <path d="M30 166 H170" {...s} />
        </>
      )}
      {icon === "toast" && (
        <>
          <path
            d="M56 150 V96 a28 28 0 0 1 -6 -44 a40 40 0 0 1 100 0 a28 28 0 0 1 -6 44 V150 Z"
            {...s}
          />
          <ellipse cx={100} cy={112} rx={26} ry={18} {...a} />
          <circle cx={100} cy={112} r={7} {...a} />
          <path d="M40 166 H160" {...s} />
        </>
      )}
      {icon === "glass" && (
        <>
          <path d="M66 60 H134 L124 160 H76 Z" {...s} />
          <path d="M112 36 L104 120" {...a} strokeWidth={3.5} />
          <rect
            x={82}
            y={92}
            width={16}
            height={16}
            rx={3}
            {...a}
            strokeWidth={3}
            transform="rotate(-10 90 100)"
          />
          <rect
            x={102}
            y={112}
            width={16}
            height={16}
            rx={3}
            {...a}
            strokeWidth={3}
            transform="rotate(12 110 120)"
          />
          <path d="M70 84 H130" {...s} strokeWidth={3} />
          <path d="M44 172 H156" {...s} />
        </>
      )}
    </svg>
  );
};

// ---------- Amblem / logo ----------
const Brand: React.FC<{ p: MenuProps; ready: boolean }> = ({ p, ready }) => {
  if (p.logo) {
    return (
      <Img
        src={staticFile(p.logo)}
        style={{ height: 110, maxWidth: 520, objectFit: "contain" }}
      />
    );
  }
  const nameSize = ready
    ? fitOneLine(p.businessName, {
        max: 46,
        min: 26,
        width: 690,
        weight: 500,
        family: SERIF,
      })
    : 46;
  const tag = p.tagline.toUpperCase();
  const tagSize = ready
    ? fitOneLine(tag, {
        max: 17,
        min: 12,
        width: 690,
        weight: 500,
        family: SANS,
        letterSpacing: 17 * 0.24,
      })
    : 17;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <div
        style={{
          width: 100,
          height: 100,
          borderRadius: 50,
          border: `2px solid ${p.accent}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 7,
            borderRadius: 50,
            border: `1px solid ${p.accent}`,
            opacity: 0.5,
          }}
        />
        <div
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 40,
            color: p.accent,
            letterSpacing: "0.02em",
          }}
        >
          {initials(p.businessName)}
        </div>
      </div>
      <div>
        <div
          style={{
            fontFamily: SERIF,
            fontWeight: 500,
            fontSize: nameSize,
            color: C.cream,
            whiteSpace: "nowrap",
            lineHeight: 1.1,
          }}
        >
          {p.businessName}
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: tagSize,
            letterSpacing: "0.24em",
            color: C.soft,
            whiteSpace: "nowrap",
            marginTop: 8,
          }}
        >
          {tag}
        </div>
      </div>
    </div>
  );
};

// ---------- Tek bir menü ekranı ----------
const PHOTO_W = 860;
const RX = 960; // sağ sütun
const RW = W - RX - 100;
const LIST_TOP = 400;
const LIST_BOTTOM = 950;

const MenuScreen: React.FC<{
  p: MenuProps;
  index: number;
  t: number;
  ready: boolean;
}> = ({ p, index, t, ready }) => {
  const sc = p.screens[index];
  const fe = sc.featured;
  const n = Math.max(1, sc.items.length);
  const rowH = Math.min(118, (LIST_BOTTOM - LIST_TOP) / n);
  const hasDesc = sc.items.some((it) => it.desc);
  const nameMax = Math.min(42, Math.floor(rowH * (hasDesc ? 0.44 : 0.52)));
  const priceSize = Math.round(nameMax * 0.86);
  const descSize = Math.max(17, Math.round(nameMax * 0.54));
  const tagSize = Math.max(13, Math.round(nameMax * 0.4));
  const prices = sc.items.map((it) => money(p, it.price));
  const priceW = ready
    ? Math.max(...prices.map((x) => textWidth(x, priceSize, 600, SANS)))
    : 150;
  const tagW = (it: (typeof sc.items)[number]) =>
    it.tag && ready
      ? textWidth(it.tag.toUpperCase(), tagSize, 600, SANS, tagSize * 0.14) +
        22 +
        16
      : 0;
  const nameRoom = RW - priceW - 70;
  // Aynı ekranda tek isim boyutu: en sıkışık satıra göre.
  const nameSize = ready
    ? Math.min(
        ...sc.items.map((it) =>
          fitOneLine(it.name, {
            max: nameMax,
            min: 20,
            width: nameRoom - tagW(it),
            weight: 500,
            family: SERIF,
          }),
        ),
      )
    : nameMax;
  const descFit = ready
    ? Math.min(
        descSize,
        ...sc.items
          .filter((it) => it.desc)
          .map((it) =>
            fitOneLine(it.desc ?? "", {
              max: descSize,
              min: 14,
              width: RW - priceW - 40,
              weight: 400,
              family: SANS,
            }),
          ),
      )
    : descSize;

  const titleIn = ease(interpolate(t, [0, 22], [0, 1], clamp));
  const photoScale = interpolate(t, [0, SCREEN + FADE], [1.12, 1.02], clamp);
  const photoX = interpolate(t, [0, SCREEN + FADE], [-18, 10], clamp);
  const cardIn = ease(interpolate(t, [14, 36], [0, 1], clamp));
  const pop = spring({
    frame: t - 26,
    fps: FPS,
    config: { damping: 11, stiffness: 140 },
  });
  const float = Math.sin((t / 90) * Math.PI * 2) * 6;
  const fePrice = money(p, fe.price);
  const badgePrice = ready
    ? fitOneLine(fePrice, {
        max: 54,
        min: 26,
        width: 150,
        weight: 700,
        family: SANS,
      })
    : 54;
  const feName = ready
    ? fitOneLine(fe.name, {
        max: 72,
        min: 40,
        width: 560,
        weight: 500,
        family: SERIF,
      })
    : 72;
  const feDesc = ready
    ? fitOneLine(fe.desc, {
        max: 26,
        min: 17,
        width: 560,
        weight: 400,
        family: SANS,
      })
    : 26;

  return (
    <AbsoluteFill>
      {/* Sol: fotoğraf */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: PHOTO_W,
          height: H,
          overflow: "hidden",
          background: C.bg2,
        }}
      >
        {sc.photo ? (
          <Img
            src={staticFile(sc.photo)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `translateX(${photoX}px) scale(${photoScale})`,
            }}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              left: 210,
              top: 200,
              width: 440,
              height: 440,
              opacity: 0.9,
            }}
          >
            <Illustration icon={sc.icon} accent={p.accent} t={t} />
          </div>
        )}
        {/* Sağ kenar zemine erir, alt kısım kart için koyulaşır */}
        <AbsoluteFill
          style={{
            background: `linear-gradient(90deg, rgba(22,16,12,0) 62%, ${C.bg} 100%), linear-gradient(180deg, rgba(22,16,12,0.25) 0%, rgba(22,16,12,0) 30%, rgba(22,16,12,0.15) 50%, rgba(22,16,12,0.92) 100%)`,
          }}
        />
      </div>

      {/* Öne çıkan ürün kartı */}
      <div
        style={{
          position: "absolute",
          left: 80,
          bottom: 96,
          width: 580,
          opacity: cardIn,
          transform: `translateY(${(1 - cardIn) * 30}px)`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 17,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: C.bg,
            background: p.accent,
            padding: "9px 16px 8px",
            borderRadius: 4,
          }}
        >
          {fe.label}
        </div>
        <div
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: feName,
            color: C.cream,
            lineHeight: 1.1,
            marginTop: 18,
            whiteSpace: "nowrap",
            textShadow: "0 4px 24px rgba(0,0,0,0.5)",
          }}
        >
          {fe.name}
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontSize: feDesc,
            color: "rgba(243,233,220,0.82)",
            marginTop: 10,
            whiteSpace: "nowrap",
          }}
        >
          {fe.desc}
        </div>
      </div>

      {/* Fiyat rozeti: fotoğrafın sağ kenarına taşar */}
      <div
        style={{
          position: "absolute",
          left: PHOTO_W - 130,
          top: 600,
          width: 200,
          height: 200,
          borderRadius: 100,
          background: p.accent,
          boxShadow: "0 24px 50px rgba(0,0,0,0.45)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `translateY(${float}px) scale(${pop}) rotate(-8deg)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 9,
            borderRadius: 100,
            border: `2px dashed rgba(22,16,12,0.35)`,
          }}
        />
        {p.priceLabel && (
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 15,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(22,16,12,0.7)",
            }}
          >
            {p.priceLabel}
          </div>
        )}
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: badgePrice,
            color: C.bg,
            lineHeight: 1.05,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {fePrice}
        </div>
      </div>

      {/* Sağ: başlık */}
      <div
        style={{
          position: "absolute",
          left: RX,
          top: 236,
          width: RW,
          opacity: titleIn,
          transform: `translateY(${(1 - titleIn) * 24}px)`,
          display: "flex",
          alignItems: "baseline",
          gap: 28,
        }}
      >
        <div
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: ready
              ? fitOneLine(sc.title, {
                  max: 104,
                  min: 44,
                  width: RW - (p.screens.length > 1 ? 190 : 40),
                  weight: 400,
                  family: SERIF,
                })
              : 104,
            color: C.cream,
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          {sc.title}
        </div>
        <div
          style={{
            flex: 1,
            height: 2,
            background: C.hair,
            transform: "translateY(-14px)",
          }}
        />
        {p.screens.length > 1 && (
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 20,
              letterSpacing: "0.24em",
              color: p.accent,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(p.screens.length).padStart(2, "0")}
          </div>
        )}
      </div>

      {/* Sağ: ürünler */}
      <div style={{ position: "absolute", left: RX, top: LIST_TOP, width: RW }}>
        {sc.items.map((it, i) => {
          const k = ease(
            interpolate(t, [12 + i * 4, 30 + i * 4], [0, 1], clamp),
          );
          return (
            <div
              key={i}
              style={{
                height: rowH,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                opacity: k,
                transform: `translateX(${(1 - k) * 30}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
                <div
                  style={{
                    fontFamily: SERIF,
                    fontWeight: 500,
                    fontSize: nameSize,
                    color: C.cream,
                    whiteSpace: "nowrap",
                  }}
                >
                  {it.name}
                </div>
                {it.tag && (
                  <div
                    style={{
                      fontFamily: SANS,
                      fontWeight: 600,
                      fontSize: tagSize,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: p.accent,
                      border: `1.5px solid ${p.accent}`,
                      borderRadius: 30,
                      padding: "3px 10px 2px",
                      whiteSpace: "nowrap",
                      transform: "translateY(-4px)",
                    }}
                  >
                    {it.tag}
                  </div>
                )}
                <div
                  style={{
                    flex: 1,
                    borderBottom: `2px dotted ${C.hair}`,
                    transform: "translateY(-7px)",
                  }}
                />
                <div
                  style={{
                    fontFamily: SANS,
                    fontWeight: 600,
                    fontSize: priceSize,
                    color: p.accent,
                    whiteSpace: "nowrap",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {prices[i]}
                </div>
              </div>
              {it.desc && (
                <div
                  style={{
                    fontFamily: SANS,
                    fontSize: descFit,
                    color: C.soft,
                    marginTop: 5,
                    whiteSpace: "nowrap",
                  }}
                >
                  {it.desc}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Ana video ----------
export const MenuVideo: React.FC<MenuProps> = (p) => {
  const f = useCurrentFrame();
  const ready = useFontsReady(editorialFontsLoaded);
  const n = p.screens.length;
  const total = n * SCREEN;
  const half = FADE / 2;

  // Her ekranın görünürlüğü ve kendi zamanı. Ekran i, i*SCREEN - FADE anında belirmeye başlar.
  // İlk ekran videonun sonunda tekrar belirir; böylece son kare ilk kareye bağlanır.
  const layers: { i: number; t: number; o: number; key: string }[] = [];
  for (let i = 0; i < n; i++) {
    const start = i * SCREEN;
    const end = start + SCREEN;
    const out = interpolate(f, [end - FADE, end - half], [1, 0], clamp);
    if (i === 0) {
      layers.push({ i, t: f + FADE, o: out, key: "0" });
      if (f >= total - FADE) {
        layers.push({
          i,
          t: f - (total - FADE),
          o: interpolate(f, [total - half, total], [0, 1], clamp),
          key: "0-tail",
        });
      }
    } else if (f >= start - FADE && f < end) {
      const inn = interpolate(f, [start - half, start], [0, 1], clamp);
      layers.push({
        i,
        t: f - (start - FADE),
        o: Math.min(inn, out),
        key: String(i),
      });
    }
  }
  const active = Math.floor((f + half) / SCREEN) % n;
  const progress = ((((f + half) % SCREEN) + SCREEN) % SCREEN) / SCREEN;

  // Arkadaki sıcak ışık tüm video boyunca bir tur atar: başı ve sonu aynı yerde.
  const phase = (f / total) * Math.PI * 2;
  const glowX = 1400 + Math.sin(phase) * 160;
  const glowY = 520 + Math.cos(phase) * 90;
  const noteSize = ready
    ? fitOneLine(p.note, {
        max: 21,
        min: 14,
        width: RW - 60 * n - 20,
        weight: 400,
        family: SANS,
      })
    : 21;

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle 720px at ${glowX}px ${glowY}px, ${p.accent}22 0%, rgba(0,0,0,0) 70%)`,
        }}
      />
      {layers.map((l) => (
        <AbsoluteFill key={l.key} style={{ opacity: l.o }}>
          <MenuScreen p={p} index={l.i} t={l.t} ready={ready} />
        </AbsoluteFill>
      ))}

      {/* Üst: amblem ve isim */}
      <div style={{ position: "absolute", left: RX, top: 72 }}>
        <Brand p={p} ready={ready} />
      </div>

      {/* Alt: not ve ekran ilerlemesi */}
      <div
        style={{
          position: "absolute",
          left: RX,
          width: RW,
          bottom: 56,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontSize: noteSize,
            color: C.soft,
            whiteSpace: "nowrap",
          }}
        >
          {p.note}
        </div>
        <div style={{ flex: 1 }} />
        {n > 1 &&
          p.screens.map((_, i) => (
            <div
              key={i}
              style={{
                width: 50,
                height: 4,
                borderRadius: 2,
                background: C.hair,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${(i < active ? 1 : i === active ? progress : 0) * 100}%`,
                  height: "100%",
                  background: p.accent,
                }}
              />
            </div>
          ))}
      </div>

      {/* İnce film greni: düz dijital görüntüyü yumuşatır */}
      <AbsoluteFill
        style={{
          opacity: 0.07,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      >
        <svg width={W} height={H}>
          <filter id="grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves={2}
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const calculateMetadata: CalculateMetadataFunction<MenuProps> = ({
  props,
}) => ({
  durationInFrames: menuDuration(props),
});

export const MenuComposition = () => (
  <Folder name="Restaurant-Menu">
    <Composition
      id="CafeMenu"
      component={MenuVideo}
      durationInFrames={menuDuration(defaultMenuProps)}
      fps={FPS}
      width={W}
      height={H}
      schema={menuSchema}
      defaultProps={defaultMenuProps}
      calculateMetadata={calculateMetadata}
    />
  </Folder>
);
