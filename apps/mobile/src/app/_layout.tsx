import { Stack } from "expo-router"

import { ApiProvider } from "@/lib/trpc"
import { AuthProvider, useAuth } from "@/lib/auth"

import "@/styles/global.css"

function RootNavigator() {
  const { user, isPending } = useAuth()

  const isSignedIn = user !== null

  // Avoid flashing the sign-in screen while the stored session loads.
  if (isPending) {
    return null
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <ApiProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </ApiProvider>
  )
}
