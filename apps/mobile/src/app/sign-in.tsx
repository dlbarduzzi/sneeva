import { View } from "react-native"
import { useState } from "react"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"

import { useAuth } from "@/lib/auth"

export default function SignInScreen() {
  const { signIn } = useAuth()

  const [error, setError] = useState<string | null>(null)
  const [isSigningIn, setIsSigningIn] = useState(false)

  async function handleSignIn() {
    setError(null)
    setIsSigningIn(true)
    try {
      await signIn()
    }
    catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed")
    }
    finally {
      setIsSigningIn(false)
    }
  }

  return (
    <View className="flex-1 justify-center gap-8 bg-neutral-100 px-6">
      <View className="gap-2">
        <Text
          role="heading"
          className="text-[34px] leading-[41px] font-bold"
        >
          Sneeva
        </Text>
        <Text variant="secondary">
          Sign in to continue.
        </Text>
      </View>
      <View className="gap-3">
        <Button
          disabled={isSigningIn}
          onPress={() => void handleSignIn()}
        >
          <Text>{isSigningIn ? "Signing in…" : "Continue with Google"}</Text>
        </Button>
        {error !== null ? (
          <Text variant="secondary" className="text-sm text-red-600">
            {error}
          </Text>
        ) : null}
      </View>
    </View>
  )
}
