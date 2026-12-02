import { config } from "@sneeva/eslint-config"

export default config({
  typescript: true,
  ignores: ["apps/**"],
}, {
  files: ["pnpm-workspace.yaml"],
  rules: {
    "pnpm/yaml-enforce-settings": "off",
  },
})
