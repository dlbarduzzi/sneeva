import * as SplashScreen from "expo-splash-screen"

import { Stack } from "expo-router"
import { useEffect } from "react"

import { ApiProvider } from "@/lib/trpc"
import { AuthProvider, useAuth } from "@/lib/auth"

import "@/styles/global.css"

// Keep the native splash up until the stored session has loaded.
void SplashScreen.preventAutoHideAsync()
SplashScreen.setOptions({ duration: 300, fade: true })

function RootNavigator() {
  const { user, isPending } = useAuth()

  const isSignedIn = user !== null

  useEffect(() => {
    if (!isPending) {
      SplashScreen.hide()
    }
  }, [isPending])

  // The splash covers this; rendering nothing avoids flashing the sign-in screen.
  if (isPending) {
    return null
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="assessment" />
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
