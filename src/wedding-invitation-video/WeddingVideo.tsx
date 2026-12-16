// Düğün davetiyesi ve "Save the Date" videosu. Dikey 1080x1920, Love Story ile aynı sahne (StoryStage):
//   1. Keten masada mumdan mühürlü zarf (çiftin baş harfleri); mühür kırılır, davetiye kartı çıkar:
//      "Together with their families", isimler altın varakla el yazısı, tarih, saat, mekân.
//      Save the Date'te kart: altın varakla "Save the Date", isimler, büyük tarih, şehir.
//   2. Kart okunsun diye bekler (hold), sonra isteğe bağlı nişan fotoğrafları baskı olarak düşer.
//   3. Final kartı: "We can't wait to celebrate with you", ayrıntılar (yemek, kıyafet), RSVP ve web sitesi.
//   Nedime daveti (kind "proposal") aynı kartla "Will you be my Valentine?" (ValentineProposal)
//   ve "Will you be my Groomsman?" (GroomsmanProposal) videoları da olur.
//   Parti daveti (kind "party", NyePartyInvitation): ev sahipleri, altın varakla "New Year's Eve",
//   tarih, saat, adres; finalde ayrıntılar, LCV ve gece yarısı havai fişekleri.
//   Doğum günü partisi daveti (kind "party", party "birthday", BirthdayPartyInvitation): mühürde yaş,
//   üstte "Join us to celebrate", altın varakla "Emma's 30th Birthday"; finalde "Happy Birthday" melodisi
//   sığsın diye video PARTY_TAIL kadar uzar (music.mjs --birthday ile aynı).
// Süre: INTRO + (hold + fotoğraf sayısı) * PH + FIN. Müzik love-story-video/music.mjs --hold ile aynı zamanlarda.
import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  Folder,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { z } from "zod";
import { fitOneLine, useFontsReady } from "../lib/fitText";
import { LUXE, luxeFontsLoaded, SCRIPT } from "../theme";
import {
  CardShell,
  CH,
  clamp,
  CW,
  Divider,
  ease,
  Foil,
  Glints,
  H,
  initials,
  io,
  LuxeFilters,
  LuxeTheme,
  Monogram,
  SmallCaps,
  THEMES as BABY_THEMES,
  W,
  WriteOn,
} from "../baby-announcement-video/LuxeVideo";
import {
  durationFor,
  FPS,
  INK_ON_CARD,
  LOVE_THEMES,
  measure,
  SAMPLE_PHOTOS,
  SOFT_ON_CARD,
  splitNames,
  StoryStage,
  twoLines,
} from "../love-story-video/LoveStoryVideo";

export const WEDDING_THEMES: Record<
  "ivory" | "sage" | "blush" | "noir" | "midnight" | "rouge" | "forest" | "slate",
  LuxeTheme
> = {
  ivory: LOVE_THEMES.ivory,
  sage: BABY_THEMES.sage,
  blush: BABY_THEMES.blush,
  noir: LOVE_THEMES.noir,
  midnight: LOVE_THEMES.midnight,
  rouge: LOVE_THEMES.rouge, // Sevgililer Günü
  // Sağdıç daveti: koyu orman yeşili keten, altın mühür.
  forest: {
    bg: "#27352D",
    bg2: "#0D1611",
    ink: "#F1E9D6",
    soft: "#B7B5A3",
    seal: ["#D8B878", "#A3824A", "#6E5429"],
    liner: "#15201A",
    sprig: "#506052",
    dark: true,
  },
  // Sağdıç daveti: antrasit, gümüş mühür.
  slate: {
    bg: "#3A3F46",
    bg2: "#15181C",
    ink: "#EFEBE3",
    soft: "#B6B4AE",
    seal: ["#DADDE0", "#A0A5AB", "#5F656C"],
    liner: "#1D2125",
    sprig: "#5E656D",
    dark: true,
  },
};
const PETAL = {
  ivory: "#EFE4D6",
  sage: "#E9EDE2",
  blush: "#E3B7B3",
  noir: "#D9BC7A",
  midnight: "#D9BC7A",
  rouge: "#C9606C",
  forest: "#D9BC7A",
  slate: "#C9CDD2",
} as const;
/** Davetiye, nedime ve parti davetinde kartı okumak için 2 ölçü (7 sn), Save the Date'te 1 ölçü bekleme. */
export const holdFor = (kind: WeddingProps["kind"]) =>
  kind === "savethedate" ? 1 : 2;
/** Doğum günü partisi davetinde "Happy Birthday" melodisi için 3 sn (BirthdayVideo TAIL ile aynı). */
export const PARTY_TAIL = 90;
export const weddingDuration = (p: WeddingProps) =>
  durationFor(p.photos.length, holdFor(p.kind)) +
  (p.kind === "party" && p.party === "birthday" ? PARTY_TAIL : 0);

const photoSchema = z.object({
  src: z.string(),
  w: z.number(),
  h: z.number(),
  caption: z.string(),
});
export const weddingSchema = z.object({
  kind: z.enum(["invitation", "savethedate", "proposal", "party"]),
  party: z.enum(["newyear", "birthday"]), // yalnızca kind "party" için
  names: z.string(), // "Emma & Jake"; nedime davetinde davet edilen kişi ("Sophie")
  monogram: z.string(), // boşsa isimlerden ("E & J")
  intro: z.string(), // zarfın üstündeki el yazısı
  hosts: z.string(), // "Together with their families"
  request: z.string(), // "request the pleasure of your company…"
  date: z.string(), // "Saturday, June 12, 2027"
  time: z.string(), // "at four o'clock in the afternoon"
  venue: z.string(), // "Villa Rosa"
  city: z.string(), // "Florence, Italy"
  closing: z.string(), // final kartı başlığı
  details: z.array(z.string()), // final kartındaki satırlar
  rsvp: z.string(), // "Kindly reply by May 1"
  website: z.string(), // "emmaandjake.com"
  role: z.string(), // nedime daveti: "Bridesmaid", "Maid of Honor"...; parti: etkinlik adı ("New Year's Eve")
  signature: z.string(), // nedime daveti: final kartındaki imza ("Love, Emma")
  photos: z.array(photoSchema),
  theme: z.enum([
    "ivory",
    "sage",
    "blush",
    "noir",
    "midnight",
    "rouge",
    "forest",
    "slate",
  ]),
  musicSrc: z.string(),
  music: z.boolean(),
  musicVolume: z.number().min(0).max(1),
});
export type WeddingProps = z.infer<typeof weddingSchema>;

const ENGAGEMENT = ["beach", "paris", "field", "coast"];
const samplePhotos = SAMPLE_PHOTOS.filter((ph) =>
  ENGAGEMENT.some((s) => ph.src.endsWith(`/${s}.jpg`)),
).map((ph) => ({ ...ph, caption: "" }));

export const defaultInvitation: WeddingProps = {
  kind: "invitation",
  party: "newyear",
  names: "Emma & Jake",
  monogram: "",
  intro: "You're invited",
  hosts: "Together with their families",
  request:
    "request the pleasure of your company at the celebration of their marriage",
  date: "Saturday, June 12, 2027",
  time: "at four o'clock in the afternoon",
  venue: "Villa Rosa",
  city: "Florence, Italy",
  closing: "We can't wait to celebrate with you",
  details: ["Dinner & dancing to follow", "Black tie optional"],
  rsvp: "Kindly reply by May 1, 2027",
  website: "emmaandjake.com",
  role: "",
  signature: "",
  photos: samplePhotos,
  theme: "ivory",
  musicSrc: "wedding-invitation-video/invitation-4.wav",
  music: true,
  musicVolume: 0.8,
};
export const defaultSaveTheDate: WeddingProps = {
  ...defaultInvitation,
  kind: "savethedate",
  intro: "Mark your calendar",
  hosts: "",
  request: "",
  date: "06 · 12 · 2027",
  time: "",
  venue: "",
  closing: "We hope you can join us",
  details: ["Saturday, June 12, 2027", "Florence, Italy"],
  rsvp: "Formal invitation to follow",
  website: "emmaandjake.com",
  theme: "sage",
  musicSrc: "wedding-invitation-video/savethedate-4.wav",
};
const FRIENDS = ["lake", "balloons", "sparklers", "desert"];
export const defaultProposal: WeddingProps = {
  ...defaultInvitation,
  kind: "proposal",
  names: "Sophie",
  intro: "A little question for you",
  hosts: "",
  request: "",
  date: "June 12, 2027",
  time: "",
  venue: "",
  city: "Florence, Italy",
  closing: "I can't say I do without you",
  details: [
    "You've been there for every chapter. I'd love you by my side for this one.",
  ],
  rsvp: "",
  website: "",
  role: "Bridesmaid",
  signature: "Love, Emma",
  photos: SAMPLE_PHOTOS.filter((ph) =>
    FRIENDS.some((s) => ph.src.endsWith(`/${s}.jpg`)),
  ).map((ph) => ({ ...ph, caption: "" })),
  theme: "blush",
};

// "Will you be my Valentine?": nedime davetiyle aynı kart, kırmızı tema ve çift fotoğrafları.
const COUPLE = ["beach", "city", "paris", "sparklers"];
export const defaultValentine: WeddingProps = {
  ...defaultProposal,
  names: "Emma",
  intro: "A little question for you",
  date: "February 14, 2027",
  city: "",
  closing: "Forever yours",
  details: ["Every day with you feels like a love story."],
  role: "Valentine",
  signature: "Love, Jake",
  photos: SAMPLE_PHOTOS.filter((ph) =>
    COUPLE.some((s) => ph.src.endsWith(`/${s}.jpg`)),
  ).map((ph) => ({ ...ph, caption: "" })),
  theme: "rouge",
};

// "Will you be my Groomsman?": nedime davetiyle aynı kart, koyu temalar ve açık hava fotoğrafları.
// Örnekler SamplePhotos.tsx'in "buddies" modu: npm run groomsman:samples
const BUDDIES = ["lake", "desert", "field", "coast"];
export const defaultGroomsman: WeddingProps = {
  ...defaultProposal,
  names: "Michael",
  intro: "A little question for you",
  closing: "I can't say I do without you",
  details: [
    "You've had my back since day one. I'd be honored to have you by my side.",
  ],
  role: "Groomsman",
  signature: "Cheers, Jake",
  photos: SAMPLE_PHOTOS.filter((ph) =>
    BUDDIES.some((s) => ph.src.endsWith(`/${s}.jpg`)),
  ).map((ph) => ({
    ...ph,
    src: ph.src.replace("love-story-video/", "groomsman-proposal-video/"),
    caption: "",
  })),
  theme: "midnight",
};

// Yılbaşı partisi daveti: isimler ev sahipleri, role etkinlik adı. Fotoğraflar isteğe bağlı.
const PARTY = ["sparklers", "city", "snow"];
export const defaultParty: WeddingProps = {
  ...defaultInvitation,
  kind: "party",
  names: "Emma & Jake",
  intro: "You're invited",
  hosts: "",
  request: "invite you to ring in the new year",
  role: "New Year's Eve",
  date: "Thursday, December 31, 2026",
  time: "from eight o'clock until late",
  venue: "The Miller Home",
  city: "24 Oak Street, Denver",
  closing: "Let's ring in 2027 together",
  details: ["Black & gold attire", "Champagne toast at midnight"],
  rsvp: "RSVP to Emma by December 28",
  website: "",
  signature: "",
  photos: SAMPLE_PHOTOS.filter((ph) =>
    PARTY.some((s) => ph.src.endsWith(`/${s}.jpg`)),
  ).map((ph, i) => ({
    ...ph,
    caption: ["Last year's countdown", "City lights", "Winter nights"][i] ?? "",
  })),
  theme: "noir",
  musicSrc: "nye-party-invitation/party-3.wav",
};

// Doğum günü partisi daveti: mühürde yaş, üst satır hosts, altın varakla role.
const BDAY = ["balloons", "dinner", "sparklers"];
export const defaultBirthdayParty: WeddingProps = {
  ...defaultParty,
  party: "birthday",
  names: "Emma",
  monogram: "30",
  hosts: "Join us to celebrate",
  request: "",
  role: "Emma's 30th Birthday",
  date: "Saturday, March 13, 2027",
  time: "from seven o'clock in the evening",
  venue: "The Rooftop at Hotel Max",
  city: "620 Second Avenue, Seattle",
  closing: "Can't wait to celebrate with you",
  details: ["Cocktail attire", "Dinner, drinks & dancing"],
  rsvp: "RSVP to Jake by March 1",
  photos: SAMPLE_PHOTOS.filter((ph) =>
    BDAY.some((s) => ph.src.endsWith(`/${s}.jpg`)),
  ).map((ph, i) => ({
    ...ph,
    caption: ["Up, up and away", "Dinner with the girls", "Cheers to 30"][i] ?? "",
  })),
  theme: "blush",
  musicSrc: "birthday-party-invitation/birthday-party-3.wav",
};

const mono = (p: WeddingProps) =>
  p.monogram.trim() ||
  // Parti davetinde ev sahibi bir aile ya da şirketse mühürde yılın kısaltması.
  (p.kind === "party" && splitNames(p.names).length !== 2
    ? "'27"
    : initials(p.names));

const late = (f: number, at: number, k: number) => ({
  opacity: ease(f, at + k * 10, at + 26 + k * 10),
  transform: `translateY(${(1 - ease(f, at + k * 10, at + 32 + k * 10)) * 10}px)`,
});

/** İsimler: iki isim alt alta, ortada "&"; ayrılamıyorsa tek satır. */
const Names: React.FC<{ names: string; write: number; max: number }> = ({
  names,
  write,
  max,
}) => {
  const f = useCurrentFrame();
  const parts = splitNames(names);
  const one = fitOneLine(names, {
    max,
    min: 40,
    width: CW - 180,
    weight: 400,
    family: SCRIPT,
  });
  const stacked = parts.length === 2;
  const size = stacked
    ? Math.min(
        ...parts.map((s) =>
          fitOneLine(s, {
            max,
            min: 60,
            width: CW - 200,
            weight: 400,
            family: SCRIPT,
          }),
        ),
      )
    : one;
  return (
    <div style={{ position: "relative" }}>
      <WriteOn p={ease(f, write, write + 44, io)}>
        <div
          style={{
            fontFamily: SCRIPT,
            fontSize: size,
            lineHeight: 1.08,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {stacked ? (
            <>
              <Foil shine={write + 50}>{parts[0]}</Foil>
              <span
                style={{
                  fontFamily: LUXE,
                  fontStyle: "italic",
                  fontSize: size * 0.4,
                  lineHeight: 1,
                  color: SOFT_ON_CARD,
                  margin: `${size * -0.06}px 0 ${size * 0.02}px`,
                }}
              >
                &amp;
              </span>
              <Foil shine={write + 58}>{parts[1]}</Foil>
            </>
          ) : (
            <Foil shine={write + 50}>{names}</Foil>
          )}
        </div>
      </WriteOn>
      <Glints
        at={write + 56}
        spots={[
          [-40, 30, 30],
          [CW - 300, size * (stacked ? 1.9 : 0.6), 26],
        ]}
      />
    </div>
  );
};

const Column: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      height: CH - 168,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
    }}
  >
    {children}
  </div>
);

const italic = (size: number, color = INK_ON_CARD): React.CSSProperties => ({
  fontFamily: LUXE,
  fontStyle: "italic",
  fontWeight: 400,
  fontSize: size,
  lineHeight: 1.3,
  color,
});

// ---------- Davetiye kartı ----------
const InvitationCard: React.FC<{ p: WeddingProps; write: number }> = ({
  p,
  write,
}) => {
  const f = useCurrentFrame();
  const after = write + 40;
  return (
    <CardShell>
      <Column>
        <div style={{ opacity: ease(f, write - 30, write) }}>
          <Monogram text={mono(p)} color={INK_ON_CARD} />
        </div>
        {p.hosts && (
          <SmallCaps
            size={p.hosts.length > 24 ? 21 : 25}
            color={SOFT_ON_CARD}
            style={{
              whiteSpace: "nowrap",
              marginTop: 30,
              opacity: ease(f, write - 20, write + 10),
            }}
          >
            {p.hosts}
          </SmallCaps>
        )}
        <div style={{ marginTop: 20 }}>
          <Names names={p.names} write={write} max={118} />
        </div>
        {p.request && (
          <div
            style={{
              ...italic(p.request.length > 80 ? 31 : 34),
              ...late(f, after, 0),
              marginTop: 18,
              maxWidth: 560,
            }}
          >
            {p.request}
          </div>
        )}
        <Divider style={{ ...late(f, after, 1), marginTop: 24 }} />
        <SmallCaps
          size={Math.min(30, Math.floor(640 / (p.date.length * 0.87)))}
          color={INK_ON_CARD}
          style={{ ...late(f, after, 2), marginTop: 20, whiteSpace: "nowrap" }}
        >
          {p.date}
        </SmallCaps>
        {p.time && (
          <div style={{ ...italic(32, SOFT_ON_CARD), ...late(f, after, 3) }}>
            {p.time}
          </div>
        )}
        {(p.venue || p.city) && (
          <div style={{ ...late(f, after, 4), marginTop: 20 }}>
            {p.venue && (
              <SmallCaps size={28} color={INK_ON_CARD}>
                {p.venue}
              </SmallCaps>
            )}
            {p.city && (
              <div style={{ ...italic(32, SOFT_ON_CARD), marginTop: 4 }}>
                {p.city}
              </div>
            )}
          </div>
        )}
      </Column>
    </CardShell>
  );
};

// ---------- Yılbaşı partisi daveti kartı ----------
const PartyCard: React.FC<{ p: WeddingProps; write: number }> = ({
  p,
  write,
}) => {
  const f = useCurrentFrame();
  const after = write + 46;
  const name = p.role.trim() || "New Year's Eve";
  const oneSize = fitOneLine(name, {
    max: 112,
    min: 40,
    width: CW - 180,
    weight: 400,
    family: SCRIPT,
  });
  // Sığıyorsa tek satır ("New Year's Eve"), uzun adlar iki satıra bölünür;
  // "Olivia's 40th Birthday" gibi adlar "Birthday" kelimesinden önce bölünür.
  const bdaySplit = name.match(/^(.+?)\s+(Birthday\b.*)$/i);
  const event =
    oneSize >= 84
      ? [name]
      : bdaySplit && bdaySplit[1].length <= 22
        ? [bdaySplit[1], bdaySplit[2]]
        : twoLines(name);
  const eventSize = Math.min(
    ...event.map((s) =>
      fitOneLine(s, {
        max: 124,
        min: 60,
        width: CW - 180,
        weight: 400,
        family: SCRIPT,
      }),
    ),
  );
  // SmallCaps geniş harf aralıklı: tarih satırıyla aynı kaba ölçü.
  // Üst satır: doğum gününde "Join us to celebrate" (hosts), yılbaşında ev sahipleri (names).
  const top = p.hosts.trim() || p.names;
  const hostSize = Math.min(34, Math.floor(620 / (top.length * 0.87)));
  return (
    <CardShell>
      <Column>
        <div style={{ opacity: ease(f, write - 30, write) }}>
          <Monogram text={mono(p)} color={INK_ON_CARD} />
        </div>
        {top && (
          <SmallCaps
            size={hostSize}
            color={INK_ON_CARD}
            style={{
              whiteSpace: "nowrap",
              marginTop: 30,
              opacity: ease(f, write - 20, write + 10),
            }}
          >
            {top}
          </SmallCaps>
        )}
        {p.request && (
          <div
            style={{
              ...italic(p.request.length > 44 ? 30 : 34, SOFT_ON_CARD),
              opacity: ease(f, write - 14, write + 16),
              marginTop: 6,
              maxWidth: 600,
            }}
          >
            {p.request}
          </div>
        )}
        <div style={{ position: "relative", marginTop: 16 }}>
          <WriteOn p={ease(f, write, write + 44, io)}>
            <div
              style={{
                fontFamily: SCRIPT,
                fontSize: eventSize,
                lineHeight: 1.12,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {event.map((l, i) => (
                <Foil key={i} shine={write + 50 + i * 8}>
                  {l}
                </Foil>
              ))}
            </div>
          </WriteOn>
          <Glints
            at={write + 56}
            spots={[
              [-30, 40, 32],
              [CW - 320, eventSize * 1.6, 28],
            ]}
          />
        </div>
        <Divider style={{ ...late(f, after, 0), marginTop: 24 }} />
        <SmallCaps
          size={Math.min(30, Math.floor(640 / (p.date.length * 0.87)))}
          color={INK_ON_CARD}
          style={{ ...late(f, after, 1), marginTop: 20, whiteSpace: "nowrap" }}
        >
          {p.date}
        </SmallCaps>
        {p.time && (
          <div style={{ ...italic(32, SOFT_ON_CARD), ...late(f, after, 2) }}>
            {p.time}
          </div>
        )}
        {(p.venue || p.city) && (
          <div style={{ ...late(f, after, 3), marginTop: 20 }}>
            {p.venue && (
              <SmallCaps
                size={Math.min(28, Math.floor(620 / (p.venue.length * 0.87)))}
                color={INK_ON_CARD}
                style={{ whiteSpace: "nowrap" }}
              >
                {p.venue}
              </SmallCaps>
            )}
            {p.city && (
              <div
                style={{ ...italic(32, SOFT_ON_CARD), marginTop: 4, maxWidth: 620 }}
              >
                {p.city}
              </div>
            )}
          </div>
        )}
      </Column>
    </CardShell>
  );
};

// ---------- Save the Date kartı ----------
const SaveTheDateCard: React.FC<{ p: WeddingProps; write: number }> = ({
  p,
  write,
}) => {
  const f = useCurrentFrame();
  const after = write + 46;
  const dateSize = fitOneLine(p.date, {
    max: 84,
    min: 40,
    width: CW - 200,
    weight: 300,
    family: LUXE,
  });
  return (
    <CardShell>
      <Column>
        <div style={{ opacity: ease(f, write - 30, write) }}>
          <Monogram text={mono(p)} color={INK_ON_CARD} />
        </div>
        <div style={{ position: "relative", marginTop: 30 }}>
          <WriteOn p={ease(f, write, write + 44, io)}>
            <div
              style={{
                fontFamily: SCRIPT,
                fontSize: 128,
                lineHeight: 1.12,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <Foil shine={write + 50}>Save the</Foil>
              <Foil shine={write + 58}>Date</Foil>
            </div>
          </WriteOn>
          <Glints
            at={write + 56}
            spots={[
              [-30, 40, 32],
              [CW - 320, 200, 28],
            ]}
          />
        </div>
        <Divider style={{ ...late(f, after, 0), marginTop: 26 }} />
        <SmallCaps
          size={34}
          color={INK_ON_CARD}
          style={{ ...late(f, after, 1), marginTop: 22 }}
        >
          {p.names}
        </SmallCaps>
        <div
          style={{
            ...late(f, after, 2),
            marginTop: 22,
            fontFamily: LUXE,
            fontWeight: 300,
            fontSize: dateSize,
            letterSpacing: "0.06em",
            lineHeight: 1.1,
            color: INK_ON_CARD,
            fontVariantNumeric: "lining-nums",
          }}
        >
          {p.date}
        </div>
        {p.city && (
          <div
            style={{
              ...italic(34, SOFT_ON_CARD),
              ...late(f, after, 3),
              marginTop: 12,
            }}
          >
            {p.city}
          </div>
        )}
      </Column>
    </CardShell>
  );
};

// ---------- Nedime daveti kartı ----------
const ProposalCard: React.FC<{ p: WeddingProps; write: number }> = ({
  p,
  write,
}) => {
  const f = useCurrentFrame();
  const role = `${p.role.trim() || "Bridesmaid"}?`;
  const roleSize = fitOneLine(role, {
    max: 132,
    min: 64,
    width: CW - 190,
    weight: 400,
    family: SCRIPT,
  });
  const ask = write + 54; // "will you be my" ve rol, isimden sonra
  const where = [p.date, p.city].map((x) => x.trim()).filter(Boolean);
  return (
    <CardShell>
      <Column>
        <div style={{ opacity: ease(f, write - 30, write) }}>
          <Monogram text={mono(p)} color={INK_ON_CARD} />
        </div>
        <div style={{ marginTop: 26 }}>
          <Names names={p.names} write={write} max={104} />
        </div>
        <SmallCaps
          size={27}
          color={SOFT_ON_CARD}
          style={{ ...late(f, ask, 0), marginTop: 22, whiteSpace: "nowrap" }}
        >
          will you be my
        </SmallCaps>
        <div style={{ position: "relative", marginTop: 6 }}>
          <WriteOn p={ease(f, ask + 16, ask + 60, io)}>
            <div
              style={{
                fontFamily: SCRIPT,
                fontSize: roleSize,
                lineHeight: 1.15,
              }}
            >
              <Foil shine={ask + 66}>{role}</Foil>
            </div>
          </WriteOn>
          <Glints
            at={ask + 70}
            spots={[
              [-30, 20, 30],
              [CW - 320, roleSize * 0.7, 26],
            ]}
          />
        </div>
        {where.length > 0 && (
          <>
            <Divider style={{ ...late(f, ask + 60, 0), marginTop: 26 }} />
            <div
              style={{
                ...italic(32, SOFT_ON_CARD),
                ...late(f, ask + 60, 1),
                marginTop: 14,
                whiteSpace: "nowrap",
              }}
            >
              {where.join(" · ")}
            </div>
          </>
        )}
      </Column>
    </CardShell>
  );
};

// ---------- Final kartı ----------
const DetailsCard: React.FC<{ p: WeddingProps; write: number }> = ({
  p,
  write,
}) => {
  const f = useCurrentFrame();
  const head = twoLines(p.closing);
  const headSize = Math.min(
    ...head.map((s) =>
      fitOneLine(s, {
        max: 112,
        min: 56,
        width: CW - 170,
        weight: 400,
        family: SCRIPT,
      }),
    ),
  );
  const after = write + 36;
  const lines = p.details.map((s) => s.trim()).filter(Boolean);
  return (
    <CardShell>
      <Column>
        <Monogram text={mono(p)} color={INK_ON_CARD} />
        <div style={{ position: "relative", marginTop: 30 }}>
          <WriteOn p={ease(f, write, write + 50, io)}>
            <div
              style={{
                fontFamily: SCRIPT,
                fontSize: headSize,
                lineHeight: 1.14,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {head.map((l, i) => (
                <Foil key={i} shine={write + 56 + i * 8}>
                  {l}
                </Foil>
              ))}
            </div>
          </WriteOn>
          <Glints
            at={write + 60}
            spots={[
              [-20, 30, 32],
              [CW - 300, headSize * 1.5, 28],
            ]}
          />
        </div>
        <Divider style={{ ...late(f, after, 0), marginTop: 28 }} />
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              ...italic(lines.length > 3 ? 33 : 38),
              ...late(f, after, 1 + i),
              marginTop: i ? 4 : 22,
              maxWidth: 600,
            }}
          >
            {l}
          </div>
        ))}
        {p.rsvp && (
          <SmallCaps
            size={Math.min(24, Math.floor(640 / (p.rsvp.length * 0.87)))}
            color={INK_ON_CARD}
            style={{
              ...late(f, after, 2 + lines.length),
              marginTop: 30,
              whiteSpace: "nowrap",
            }}
          >
            {p.rsvp}
          </SmallCaps>
        )}
        {p.website && (
          <div
            style={{
              ...italic(30, SOFT_ON_CARD),
              ...late(f, after, 3 + lines.length),
              marginTop: 8,
            }}
          >
            {p.website}
          </div>
        )}
        {p.signature && (
          <div
            style={{
              ...late(f, after, 2 + lines.length),
              marginTop: 30,
              fontFamily: SCRIPT,
              fontSize: fitOneLine(p.signature, {
                max: 64,
                min: 36,
                width: CW - 220,
                weight: 400,
                family: SCRIPT,
              }),
              color: INK_ON_CARD,
            }}
          >
            {p.signature}
          </div>
        )}
      </Column>
    </CardShell>
  );
};

export const WeddingVideo: React.FC<WeddingProps> = (p) => {
  const ready = useFontsReady(luxeFontsLoaded);
  const hold = holdFor(p.kind);
  const total = weddingDuration(p);
  const invite = p.kind === "invitation";
  const party = p.kind === "party";
  const title =
    p.kind === "proposal"
      ? `Will you be my ${p.role.trim() || "Bridesmaid"}?`
      : party
        ? p.role.trim() || "New Year's Eve"
        : invite
          ? "The Wedding of"
          : "Save the Date";
  return (
    <AbsoluteFill style={{ background: WEDDING_THEMES[p.theme].bg }}>
      {ready && (
        <StoryStage
          s={{
            theme: WEDDING_THEMES[p.theme],
            petal: PETAL[p.theme],
            intro: p.intro,
            names: p.names,
            mono: mono(p),
            title,
            photos: p.photos,
            hold,
            cover: (write) =>
              p.kind === "proposal" ? (
                <ProposalCard p={p} write={write} />
              ) : party ? (
                <PartyCard p={p} write={write} />
              ) : invite ? (
                <InvitationCard p={p} write={write} />
              ) : (
                <SaveTheDateCard p={p} write={write} />
              ),
            finale: (write) => <DetailsCard p={p} write={write} />,
            fireworks: party,
          }}
        />
      )}
      <LuxeFilters />
      {p.music && p.musicSrc && (
        <Audio
          src={staticFile(p.musicSrc)}
          volume={(fr) =>
            p.musicVolume *
            interpolate(fr, [0, 4, total - 60, total - 2], [0, 1, 1, 0], clamp)
          }
        />
      )}
    </AbsoluteFill>
  );
};

const calculateMetadata: CalculateMetadataFunction<WeddingProps> = async ({
  props,
}) => ({
  durationInFrames: weddingDuration(props),
  props: { ...props, photos: await Promise.all(props.photos.map(measure)) },
});

export const WeddingComposition = () => (
  <Folder name="Wedding">
    <Composition
      id="WeddingInvitation"
      component={WeddingVideo}
      durationInFrames={durationFor(4, 2)}
      fps={FPS}
      width={W}
      height={H}
      schema={weddingSchema}
      defaultProps={defaultInvitation}
      calculateMetadata={calculateMetadata}
    />
    <Composition
      id="SaveTheDate"
      component={WeddingVideo}
      durationInFrames={durationFor(4, 1)}
      fps={FPS}
      width={W}
      height={H}
      schema={weddingSchema}
      defaultProps={defaultSaveTheDate}
      calculateMetadata={calculateMetadata}
    />
    <Composition
      id="BridesmaidProposal"
      component={WeddingVideo}
      durationInFrames={durationFor(4, 2)}
      fps={FPS}
      width={W}
      height={H}
      schema={weddingSchema}
      defaultProps={defaultProposal}
      calculateMetadata={calculateMetadata}
    />
    <Composition
      id="ValentineProposal"
      component={WeddingVideo}
      durationInFrames={durationFor(4, 2)}
      fps={FPS}
      width={W}
      height={H}
      schema={weddingSchema}
      defaultProps={defaultValentine}
      calculateMetadata={calculateMetadata}
    />
    <Composition
      id="GroomsmanProposal"
      component={WeddingVideo}
      durationInFrames={durationFor(4, 2)}
      fps={FPS}
      width={W}
      height={H}
      schema={weddingSchema}
      defaultProps={defaultGroomsman}
      calculateMetadata={calculateMetadata}
    />
    <Composition
      id="NyePartyInvitation"
      component={WeddingVideo}
      durationInFrames={durationFor(3, 2)}
      fps={FPS}
      width={W}
      height={H}
      schema={weddingSchema}
      defaultProps={defaultParty}
      calculateMetadata={calculateMetadata}
    />
    <Composition
      id="BirthdayPartyInvitation"
      component={WeddingVideo}
      durationInFrames={durationFor(3, 2) + PARTY_TAIL}
      fps={FPS}
      width={W}
      height={H}
      schema={weddingSchema}
      defaultProps={defaultBirthdayParty}
      calculateMetadata={calculateMetadata}
    />
  </Folder>
);
