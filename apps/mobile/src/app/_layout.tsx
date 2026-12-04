import { Stack } from "expo-router"

import { ApiProvider } from "@/lib/trpc"
import { AuthProvider, useAuth } from "@/lib/auth"

import "@/styles/global.css"

function RootNavigator() {
  const { user } = useAuth()
  const isSignedIn = user !== null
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
