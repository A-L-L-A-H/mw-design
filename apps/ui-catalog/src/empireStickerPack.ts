import stickerAllahCom from "@moonwitness/assets/illustrations/empire-pack/sticker-allah-com.png";
import stickerEmpireOfLight from "@moonwitness/assets/illustrations/empire-pack/sticker-empire-of-light.png";
import stickerMoonWitness from "@moonwitness/assets/illustrations/empire-pack/sticker-moon-witness.png";
import stickerRocksoulDx from "@moonwitness/assets/illustrations/empire-pack/sticker-rocksoul-dx.png";
import stickerTheNineWorlds from "@moonwitness/assets/illustrations/empire-pack/sticker-the-nine-worlds.png";
import stickerExplore from "@moonwitness/assets/illustrations/empire-pack/sticker-explore.png";
import stickerCreate from "@moonwitness/assets/illustrations/empire-pack/sticker-create.png";
import stickerLearn from "@moonwitness/assets/illustrations/empire-pack/sticker-learn.png";
import stickerShare from "@moonwitness/assets/illustrations/empire-pack/sticker-share.png";
import stickerConnect from "@moonwitness/assets/illustrations/empire-pack/sticker-connect.png";
import stickerDream from "@moonwitness/assets/illustrations/empire-pack/sticker-dream.png";
import stickerPlay from "@moonwitness/assets/illustrations/empire-pack/sticker-play.png";
import stickerBuild from "@moonwitness/assets/illustrations/empire-pack/sticker-build.png";
import stickerDiscover from "@moonwitness/assets/illustrations/empire-pack/sticker-discover.png";
import stickerJourney from "@moonwitness/assets/illustrations/empire-pack/sticker-journey.png";
import stickerTogether from "@moonwitness/assets/illustrations/empire-pack/sticker-together.png";

export interface EmpireStickerAsset {
  readonly id: string;
  readonly label: string;
  readonly src: string;
  readonly importPath: string;
}

export const EMPIRE_STICKERS = {
  allahCom: stickerAllahCom,
  empireOfLight: stickerEmpireOfLight,
  moonWitness: stickerMoonWitness,
  rocksoulDx: stickerRocksoulDx,
  theNineWorlds: stickerTheNineWorlds,
  explore: stickerExplore,
  create: stickerCreate,
  learn: stickerLearn,
  share: stickerShare,
  connect: stickerConnect,
  dream: stickerDream,
  play: stickerPlay,
  build: stickerBuild,
  discover: stickerDiscover,
  journey: stickerJourney,
  together: stickerTogether,
} as const;

export const EMPIRE_STICKER_PACK: readonly EmpireStickerAsset[] = [
  { id: "allah-com", label: "A-L-L-A-H.COM", src: stickerAllahCom, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-allah-com.png" },
  { id: "empire-of-light", label: "EMPIRE OF LIGHT", src: stickerEmpireOfLight, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-empire-of-light.png" },
  { id: "moon-witness", label: "MOON WITNESS", src: stickerMoonWitness, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-moon-witness.png" },
  { id: "rocksoul-dx", label: "ROCKSOUL DX", src: stickerRocksoulDx, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-rocksoul-dx.png" },
  { id: "the-nine-worlds", label: "THE NINE WORLDS", src: stickerTheNineWorlds, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-the-nine-worlds.png" },
  { id: "explore", label: "EXPLORE", src: stickerExplore, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-explore.png" },
  { id: "create", label: "CREATE", src: stickerCreate, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-create.png" },
  { id: "learn", label: "LEARN", src: stickerLearn, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-learn.png" },
  { id: "share", label: "SHARE", src: stickerShare, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-share.png" },
  { id: "connect", label: "CONNECT", src: stickerConnect, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-connect.png" },
  { id: "dream", label: "DREAM", src: stickerDream, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-dream.png" },
  { id: "play", label: "PLAY", src: stickerPlay, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-play.png" },
  { id: "build", label: "BUILD", src: stickerBuild, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-build.png" },
  { id: "discover", label: "DISCOVER", src: stickerDiscover, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-discover.png" },
  { id: "journey", label: "JOURNEY", src: stickerJourney, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-journey.png" },
  { id: "together", label: "TOGETHER", src: stickerTogether, importPath: "@moonwitness/assets/illustrations/empire-pack/sticker-together.png" },
];
