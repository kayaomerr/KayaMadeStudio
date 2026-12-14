import { CheckinComposition } from "./airbnb-welcome-video/CheckinVideo";
import { EtsyAssetsComposition } from "./airbnb-welcome-video/EtsyAssets";
import { MenuEtsyComposition } from "./restaurant-menu-video/EtsyAssets";
import { MenuComposition } from "./restaurant-menu-video/MenuVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <CheckinComposition />
      <EtsyAssetsComposition />
      <MenuComposition />
      <MenuEtsyComposition />
    </>
  );
};
