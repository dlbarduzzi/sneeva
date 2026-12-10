import { config } from "@sneeva/eslint-config/base"

import expo from "eslint-plugin-expo"

// @ts-expect-error -- no types published
import reactNative from "eslint-plugin-react-native"

import { fixupPluginRules } from "@eslint/compat"

export default config({
  react: true,
  typescript: {
    tsconfigPath: "tsconfig.json",
  },
  ignores: [
    ".expo/**",
    "assets/sneeva.icon/**",
    "expo-env.d.ts",
  ],
}, {
  files: ["**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}"],
  rules: {
    "react-refresh/only-export-components": "off",
    // Server code must never reach the app bundle: the api package is types-only here,
    // and server-only packages are off-limits entirely.
    "ts/no-restricted-imports": ["error", {
      patterns: [
        {
          group: [
            "@sneeva/api",
            "@sneeva/api/*",
          ],
          message: "Only `import type` is allowed from @sneeva/api in the mobile app.",
          allowTypeImports: true,
        },
        {
          group: [
            "@sneeva/assessment",
            "@sneeva/assessment/*",
            "@sneeva/db",
            "@sneeva/db/*",
            "@sneeva/auth",
            "@sneeva/auth/*",
            "@sneeva/logger",
            "@sneeva/logger/*",
            "@sneeva/server",
            "@sneeva/server/*",
          ],
          message: "Server-only package: not allowed in the mobile app (assessment content comes from the API).",
        },
      ],
    }],
    "style/jsx-curly-newline": "off",
  },
}, {
  files: ["src/**/*.{js,jsx,ts,tsx}"],
  plugins: {
    "expo": expo,
    "react-native": fixupPluginRules(reactNative),
  },
  rules: {
    "e18e/prefer-url-canparse": "off",
    "expo/no-dynamic-env-var": "error",
    "expo/no-env-var-destructuring": "error",
    "expo/prefer-box-shadow": "error",
    "expo/use-dom-exports": "error",
    "react-native/no-inline-styles": "error",
    "react-native/no-raw-text": [
      "error",
      {
        // Components that render their children inside <Text>.
        skip: [
          "NativeTabs.Trigger.Label",
          "CardTitle",
          "CardDescription",
          "InsightTitle",
          "InsightDescription",
        ],
      },
    ],
    "react-native/no-single-element-style-arrays": "error",
    "react-native/no-unused-styles": "error",
    "react-native/split-platform-components": "error",
  },
})
