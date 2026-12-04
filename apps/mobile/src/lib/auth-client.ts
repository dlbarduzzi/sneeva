import * as SecureStore from "expo-secure-store"

import { expoClient } from "@better-auth/expo/client"
import { createAuthClient } from "better-auth/react"

import { env } from "@/lib/env"

// Session cookie is kept in SecureStore (Keychain / Keystore) under the "sneeva" prefix.
const authClient = createAuthClient({
  baseURL: env.EXPO_PUBLIC_API_URL,
  plugins: [
    expoClient({
      scheme: "sneeva",
      storagePrefix: "sneeva",
      storage: SecureStore,
    }),
  ],
})

export { authClient }
