import { config } from "@sneeva/eslint-config/base"

export default config(
  {
    type: "lib",
    typescript: {
      tsconfigPath: "tsconfig.json",
    },
  },
  {
    // Content is mostly sentences: keep each one on a single line so it can be reviewed and searched.
    files: ["src/content/*.ts"],
    rules: {
      "style/max-len": "off",
    },
  },
)
