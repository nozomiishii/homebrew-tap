// @see https://oxc.rs/docs/guide/usage/formatter/config
// @see https://github.com/nozomiishii/config
import config from "@nozomiishii/config/oxfmt";
import { defineConfig } from "oxfmt";

export default defineConfig({
  ...config,
  ignorePatterns: [
    ...(config.ignorePatterns ?? []),
    // scripts/generate-cask-api.rb が JSON.pretty_generate で生成するため
    "api/cask/**",
  ],
});
