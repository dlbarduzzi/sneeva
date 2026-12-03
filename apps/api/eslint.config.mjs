import { config } from "@sneeva/eslint-config"

export default config({
  typescript: {
    tsconfigPath: "tsconfig.json",
  },
  ignores: [
    ".next/**",
    "next-env.d.ts",
  ],
})
