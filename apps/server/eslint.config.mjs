import { config } from "@sneeva/eslint-config/base"

export default config({
  typescript: {
    tsconfigPath: "tsconfig.json",
  },
  ignores: [
    ".next/**",
    "next-env.d.ts",
  ],
})
