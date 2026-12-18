import { BabyEtsyComposition } from "./baby-announcement-video/EtsyAssets";
import { LuxeComposition } from "./baby-announcement-video/LuxeVideo";
import { BabyComposition } from "./baby-announcement-video/BabyVideo";
import { CheckinComposition } from "./airbnb-welcome-video/CheckinVideo";
import { EtsyAssetsComposition } from "./airbnb-welcome-video/EtsyAssets";
import { MenuEtsyComposition } from "./restaurant-menu-video/EtsyAssets";
import { NyeEtsyComposition } from "./nye-countdown-video/EtsyAssets";
import { NyeComposition } from "./nye-countdown-video/CountdownVideo";
import { MenuComposition } from "./restaurant-menu-video/MenuVideo";
import { LoveComposition } from "./love-story-video/LoveStoryVideo";
import { LoveSamplesComposition } from "./love-story-video/SamplePhotos";
import { LoveEtsyComposition } from "./love-story-video/EtsyAssets";
import { WeddingComposition } from "./wedding-invitation-video/WeddingVideo";
import { WeddingEtsyComposition } from "./wedding-invitation-video/EtsyAssets";
import { BirthdayComposition } from "./milestone-birthday-video/BirthdayVideo";
import { BirthdayEtsyComposition } from "./milestone-birthday-video/EtsyAssets";
import { MemorialComposition } from "./memorial-video/MemorialVideo";
import { MemorialEtsyComposition } from "./memorial-video/EtsyAssets";
import { PartyEtsyComposition } from "./nye-party-invitation/EtsyAssets";
import { BdayPartyEtsyComposition } from "./birthday-party-invitation/EtsyAssets";
import { FrameArtComposition } from "./frame-tv-art/FrameArt";
import { FrameEtsyComposition } from "./frame-tv-art/EtsyAssets";
import { ValentineEtsyComposition } from "./valentine-proposal-video/EtsyAssets";
import { ValentineInstantComposition } from "./valentine-proposal-video/InstantAssets";
import { GroomsmanEtsyComposition } from "./groomsman-proposal-video/EtsyAssets";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <CheckinComposition />
      <EtsyAssetsComposition />
      <MenuComposition />
      <MenuEtsyComposition />
      <BabyComposition />
      <BabyEtsyComposition />
      <LuxeComposition />
      <NyeComposition />
      <NyeEtsyComposition />
      <LoveComposition />
      <LoveSamplesComposition />
      <LoveEtsyComposition />
      <WeddingComposition />
      <WeddingEtsyComposition />
      <BirthdayComposition />
      <BirthdayEtsyComposition />
      <MemorialComposition />
      <MemorialEtsyComposition />
      <PartyEtsyComposition />
      <BdayPartyEtsyComposition />
      <FrameArtComposition />
      <FrameEtsyComposition />
      <ValentineEtsyComposition />
      <ValentineInstantComposition />
      <GroomsmanEtsyComposition />
    </>
  );
};
