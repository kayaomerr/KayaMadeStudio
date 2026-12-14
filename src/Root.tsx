import { CheckinComposition } from "./airbnb-welcome-video/CheckinVideo";
import { EtsyAssetsComposition } from "./airbnb-welcome-video/EtsyAssets";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <CheckinComposition />
      <EtsyAssetsComposition />
    </>
  );
};
