// Düğün davetiyesi ve Save the Date Etsy ilanları için görseller (2000x1500) ve önizleme videoları (1440x1080, sessiz).
// İki ilan: Wedding Invitation Video ve Save the Date Video. Her ilanın kendi kapağı, kart yakın planı,
// tema görseli ve önizlemesi var; "nasıl çalışır" ortak.
// Kapakta önemli her şey ortadaki kare alanda (x 250–1750): Etsy küçük resmi kareye kırpar.
import React from "react";
import { AbsoluteFill, Composition, Folder } from "remotion";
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
} from "../lib/brand";
import { SANS, SERIF } from "../theme";
import { durationFor, T } from "../love-story-video/LoveStoryVideo";
import {
  Clip,
  HowItWorks,
  Phone,
  Preview,
  previewLength,
} from "../love-story-video/EtsyAssets";
import {
  defaultInvitation,
  defaultProposal,
  defaultSaveTheDate,
  holdFor,
  WeddingProps,
  WeddingVideo,
} from "./WeddingVideo";

const W = 2000;
const H = 1500;
const N = defaultInvitation.photos.length;

/** Videonun "dolu" anları (kart yazılmış, bir baskı inmiş, final kartı okunuyor). */
const frames = (p: WeddingProps) => {
  const start = T.intro + holdFor(p.kind) * T.ph;
  const fin = start + p.photos.length * T.ph;
  return {
    envelope: 60,
    card: start - 30,
    print: start + T.ph + 92,
    finale: fin + 160,
    start,
    fin,
  };
};
const video = (p: WeddingProps) => <WeddingVideo {...p} music={false} />;

const invite = defaultInvitation;
const std = defaultSaveTheDate;
const IV = frames(invite);
const SD = frames(std);

// ---------- Kapaklar ----------
const Trio: React.FC<{ p: WeddingProps; at: [number, number, number] }> = ({
  p,
  at,
}) => (
  <>
    {at.map((fr, i) => (
      <Phone
        key={i}
        width={400}
        video={video(p)}
        frame={fr}
        rotate={[-4, 0, 4][i]}
        style={{
          left: [330, 800, 1270][i],
          top: 600 + (i === 1 ? -30 : 20),
          zIndex: i === 1 ? 1 : 0,
        }}
      />
    ))}
  </>
);
const Cover: React.FC<{
  p: WeddingProps;
  eyebrow: string;
  title: React.ReactNode;
  size: number;
  pill: string;
  note: string;
  at: [number, number, number];
}> = ({ p, eyebrow, title, size, pill, note, at }) => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>{eyebrow}</Eyebrow>
      <Headline size={size} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        {title}
      </Headline>
      <Pill style={{ marginTop: 34 }}>{pill}</Pill>
    </Center>
    <Trio p={p} at={at} />
    <Note size={50} rotate={-4} style={{ left: 1480, top: 1380 }}>
      {note}
    </Note>
  </AbsoluteFill>
);
const InviteCover = () => (
  <Cover
    p={invite}
    eyebrow="Digital wedding invitation · wax seal · gold foil"
    title={
      <>
        Wedding <Em>Invitation</Em> Video
      </>
    }
    size={118}
    pill="Personalized for you · MP4 · photos optional"
    note="text it to every guest"
    at={[IV.card, IV.print, IV.finale]}
  />
);
const StdCover = () => (
  <Cover
    p={std}
    eyebrow="Digital save the date · wax seal · gold foil"
    title={
      <>
        <Em>Save the Date</Em> Video
      </>
    }
    size={124}
    pill="Personalized for you · MP4 · photos optional"
    note="share it in one tap"
    at={[SD.card, SD.print, SD.finale]}
  />
);

// ---------- Kart yakın planı ----------
const Details: React.FC<{
  p: WeddingProps;
  eyebrow: string;
  notes: [string, string, string, string];
  word?: string;
}> = ({ p, eyebrow, notes, word = "detail" }) => {
  const at = frames(p);
  return (
    <AbsoluteFill>
      <Paper />
      <Brand style={{ left: 110, top: 96 }} />
      <Center top={210}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Headline size={96} style={{ marginTop: 20 }}>
          Every {word} is <Em>yours</Em>
        </Headline>
      </Center>
      <Phone
        width={460}
        video={video(p)}
        frame={at.card}
        rotate={-3}
        style={{ left: 470, top: 470 }}
      />
      <Phone
        width={460}
        video={video(p)}
        frame={at.finale}
        rotate={3}
        style={{ left: 1070, top: 470 }}
      />
      <Note size={44} rotate={-3} style={{ left: 120, top: 560, width: 320 }}>
        {notes[0]}
      </Note>
      <Pointer from={[330, 620]} to={[660, 740]} bend={-30} />
      <Note size={44} rotate={-3} style={{ left: 110, top: 1070, width: 330 }}>
        {notes[1]}
      </Note>
      <Pointer from={[380, 1070]} to={[640, 1060]} bend={30} />
      <Note size={44} rotate={3} style={{ left: 1600, top: 640, width: 330 }}>
        {notes[2]}
      </Note>
      <Pointer from={[1640, 700]} to={[1440, 840]} bend={-40} />
      <Note size={44} rotate={3} style={{ left: 1600, top: 1120, width: 340 }}>
        {notes[3]}
      </Note>
      <Pointer from={[1620, 1130]} to={[1430, 1050]} bend={40} />
    </AbsoluteFill>
  );
};
const InviteDetails = () => (
  <Details
    p={invite}
    eyebrow="Made only for your wedding"
    notes={[
      "your initials & names in gold foil",
      "date, time & venue",
      "your own closing line",
      "dinner, dress code & RSVP",
    ]}
  />
);
const StdDetails = () => (
  <Details
    p={std}
    eyebrow="Made only for your wedding"
    notes={[
      "your initials & names",
      "your date & city",
      "your own closing line",
      "your wedding website",
    ]}
  />
);

// ---------- Temalar ----------
const PARTY: [string, string][] = [
  ["Sophie", "Bridesmaid"],
  ["Mia", "Maid of Honor"],
  ["Lily", "Flower Girl"],
  ["Ava", "Bridesmaid"],
  ["Grace", "Matron of Honor"],
];
const variants = (base: WeddingProps): [WeddingProps, string][] =>
  base.kind === "proposal"
    ? (["ivory", "sage", "blush", "noir", "midnight"] as const).map(
        (theme, i) => [
          { ...base, theme, names: PARTY[i][0], role: PARTY[i][1] },
          theme[0].toUpperCase() + theme.slice(1),
        ],
      )
    : weddingVariants(base);
const weddingVariants = (base: WeddingProps): [WeddingProps, string][] => [
  [{ ...base, theme: "ivory", names: "Emma & Jake" }, "Ivory"],
  [{ ...base, theme: "sage", names: "Olivia & Noah" }, "Sage"],
  [{ ...base, theme: "blush", names: "Sofia & Mateo" }, "Blush"],
  [{ ...base, theme: "noir", names: "Ava & Liam" }, "Noir"],
  [{ ...base, theme: "midnight", names: "Mia & Lucas" }, "Midnight"],
];
const Themes: React.FC<{ base: WeddingProps; note?: string }> = ({
  base,
  note = "add your engagement photos, or keep it just the card",
}) => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={230}>
      <Eyebrow>Match your wedding colors</Eyebrow>
      <Headline size={104} style={{ marginTop: 22 }}>
        Five <Em>timeless</Em> themes
      </Headline>
    </Center>
    {variants(base).map(([p, label], i) => (
      <React.Fragment key={label}>
        <Phone
          width={300}
          video={video(p)}
          frame={frames(p).card}
          rotate={[-3, 1.5, -1, 2, -2][i]}
          style={{ left: 175 + i * 340, top: 520 }}
        />
        <div
          style={{
            position: "absolute",
            left: 175 + i * 340,
            width: 300,
            top: 1120,
            textAlign: "center",
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: 48,
            color: C.ink,
          }}
        >
          {label}
        </div>
      </React.Fragment>
    ))}
    <Note
      size={44}
      rotate={-2}
      style={{ left: 0, right: 0, top: 1270, textAlign: "center" }}
    >
      {note}
    </Note>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1370,
        textAlign: "center",
        fontFamily: SANS,
        fontSize: 24,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: C.soft,
      }}
    >
      Ivory · Sage · Blush · Noir · Midnight
    </div>
  </AbsoluteFill>
);
const InviteThemes = () => <Themes base={invite} />;
const StdThemes = () => <Themes base={std} />;

// ---------- Nedime daveti ----------
const prop = defaultProposal;
const PR = frames(prop);
const ProposalCover = () => (
  <AbsoluteFill>
    <Paper />
    <Brand style={{ left: 110, top: 96 }} />
    <Center top={200}>
      <Eyebrow size={26}>
        Will you be my bridesmaid? · wax seal · gold foil
      </Eyebrow>
      <Headline size={118} style={{ marginTop: 24, whiteSpace: "nowrap" }}>
        Bridesmaid <Em>Proposal</Em> Video
      </Headline>
      <Pill style={{ marginTop: 34 }}>Personalized for each of them · MP4</Pill>
    </Center>
    {[
      { ...prop, names: "Mia", role: "Maid of Honor", theme: "sage" as const },
      prop,
      { ...prop, names: "Ava", theme: "ivory" as const },
    ].map((p, i) => (
      <Phone
        key={i}
        width={400}
        video={video(p)}
        frame={PR.card}
        rotate={[-4, 0, 4][i]}
        style={{
          left: [330, 800, 1270][i],
          top: 600 + (i === 1 ? -30 : 20),
          zIndex: i === 1 ? 1 : 0,
        }}
      />
    ))}
    <Note size={50} rotate={-4} style={{ left: 1440, top: 1380 }}>
      one for each of your girls
    </Note>
  </AbsoluteFill>
);
const ProposalDetails = () => (
  <Details
    p={prop}
    word="word"
    eyebrow="Made only for her"
    notes={[
      "her initial & name in gold foil",
      "any role & your wedding date",
      "your own closing line",
      "your message & signature",
    ]}
  />
);
const ProposalThemes = () => (
  <Themes
    base={prop}
    note="any role: bridesmaid, maid of honor, flower girl & more"
  />
);
const ProposalHowItWorks = () => (
  <HowItWorks
    steps={[
      [
        "Order & personalize",
        "Add the names & roles of your bridal party, your message and a theme.",
      ],
      [
        "Add photos, if you like",
        "Up to 10 photos of you together in Etsy messages or a Google Drive / iCloud link, or none at all.",
      ],
      [
        "Receive your videos",
        "One MP4 for each person in 2 business days. Text it, email it or share it on WhatsApp.",
      ],
    ]}
    note="Vertical 1080×1920 HD MP4 with music · one video per person"
  />
);
const ProposalPreview = () => (
  <Preview
    video={video(prop)}
    clips={[
      [50, 40],
      [84, 90],
      [216, 120],
      [PR.start + T.ph, 60],
      [PR.fin + 20, 85],
    ]}
    eyebrow="Bridesmaid proposal video"
    title={
      <>
        Will you be
        <br />
        <Em>my bridesmaid?</Em>
      </>
    }
    features={[
      "Her initial on a wax seal",
      "Her name in gold foil",
      "Any role, any wording",
      "Your message & signature",
    ]}
    end={
      <>
        Ask them <Em>beautifully</Em>.
      </>
    }
  />
);

// ---------- Nasıl çalışır ----------
const WeddingHowItWorks = () => (
  <HowItWorks
    steps={[
      [
        "Order & personalize",
        "Fill in your names, date, venue and RSVP details, and pick a theme.",
      ],
      [
        "Add photos, if you like",
        "Up to 10 engagement photos in Etsy messages or a Google Drive / iCloud link, or none at all.",
      ],
      [
        "Receive your video",
        "Your MP4 arrives in 2 business days. Text it, email it or share it on WhatsApp.",
      ],
    ]}
    note="Vertical 1080×1920 HD MP4 with music · one video for all your guests"
  />
);

// ---------- Önizleme videoları ----------
const clipsFor = (p: WeddingProps): Clip[] => {
  const at = frames(p);
  return [
    [50, 40],
    [84, 90],
    [216, 110],
    [at.start + T.ph, 70],
    [at.fin + 20, 95],
  ];
};
const InvitePreview = () => (
  <Preview
    video={video(invite)}
    clips={clipsFor(invite)}
    eyebrow="Digital wedding invitation"
    title={
      <>
        Wedding
        <br />
        <Em>Invitation</Em>
      </>
    }
    features={[
      "Your initials on a wax seal",
      "Your names in gold foil",
      "Date, venue & RSVP",
      "Engagement photos, optional",
    ]}
    end={
      <>
        One video, <Em>every</Em> guest.
      </>
    }
  />
);
const StdPreview = () => (
  <Preview
    video={video(std)}
    clips={clipsFor(std)}
    eyebrow="Digital save the date"
    title={
      <>
        Save
        <br />
        <Em>the Date</Em>
      </>
    }
    features={[
      "Your initials on a wax seal",
      "Save the Date in gold foil",
      "Your date, city & website",
      "Engagement photos, optional",
    ]}
    end={
      <>
        Mark <Em>their</Em> calendars.
      </>
    }
  />
);

// Freeze edilen kare kompozisyon süresinin içinde olmalı, yoksa 0. kareye düşer.
const still = {
  width: W,
  height: H,
  fps: 30,
  durationInFrames: durationFor(N, holdFor("invitation")),
};
const preview = (clips: Clip[]) => ({
  durationInFrames: previewLength(clips),
  fps: 30,
  width: 1440,
  height: 1080,
});
export const WeddingEtsyComposition = () => (
  <Folder name="Etsy-Wedding">
    <Composition
      id="WeddingEtsyPreview"
      component={InvitePreview}
      {...preview(clipsFor(invite))}
    />
    <Composition id="WeddingEtsyCover" component={InviteCover} {...still} />
    <Composition id="WeddingEtsyDetails" component={InviteDetails} {...still} />
    <Composition id="WeddingEtsyThemes" component={InviteThemes} {...still} />
    <Composition
      id="WeddingEtsyHowItWorks"
      component={WeddingHowItWorks}
      {...still}
    />
    <Composition
      id="StdEtsyPreview"
      component={StdPreview}
      {...preview(clipsFor(std))}
    />
    <Composition id="StdEtsyCover" component={StdCover} {...still} />
    <Composition id="StdEtsyDetails" component={StdDetails} {...still} />
    <Composition id="StdEtsyThemes" component={StdThemes} {...still} />
    <Composition
      id="ProposalEtsyPreview"
      component={ProposalPreview}
      {...preview([
        [50, 40],
        [84, 90],
        [216, 120],
        [PR.start + T.ph, 60],
        [PR.fin + 20, 85],
      ])}
    />
    <Composition id="ProposalEtsyCover" component={ProposalCover} {...still} />
    <Composition
      id="ProposalEtsyDetails"
      component={ProposalDetails}
      {...still}
    />
    <Composition
      id="ProposalEtsyThemes"
      component={ProposalThemes}
      {...still}
    />
    <Composition
      id="ProposalEtsyHowItWorks"
      component={ProposalHowItWorks}
      {...still}
    />
  </Folder>
);
