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
    "assets/expo.icon/**",
    "expo-env.d.ts",
  ],
}, {
  files: ["**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}"],
  rules: {
    "react-refresh/only-export-components": "off",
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
        skip: ["NativeTabs.Trigger.Label"],
      },
    ],
    "react-native/no-single-element-style-arrays": "error",
    "react-native/no-unused-styles": "error",
    "react-native/split-platform-components": "error",
  },
})
