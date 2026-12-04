import { config } from "@sneeva/eslint-config/base"

export default config({
  type: "lib",
  typescript: {
    tsconfigPath: "tsconfig.json",
  },
  ignores: ["migrations/**"],
})
