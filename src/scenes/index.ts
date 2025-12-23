import { ScenesComposer } from "grammy-scenes";

import { BotContext } from "types/index.js";
import { mainScene } from "scenes/main.js";
import { authScene } from "scenes/auth.js";
import { loggerScene } from "scenes/logger.js";

export const scenes = new ScenesComposer<BotContext>(
  mainScene,
  authScene,
  loggerScene,
);
