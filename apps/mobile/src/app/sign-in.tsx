import { cn } from "cn"

import { Link } from "expo-router"
import { Image } from "expo-image"
import { useState } from "react"
import { StatusBar } from "expo-status-bar"
import { ActivityIndicator, Alert, StyleSheet, View } from "react-native"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"
import { GlowBackground } from "@/components/glow-background"

import { AppleLogo } from "@/components/logo/apple"
import { GoogleLogo } from "@/components/logo/google"

import { useAuth } from "@/lib/auth"

import logo from "@/assets/images/logo-wordmark-white.svg"

const styles = StyleSheet.create({
  logo: {
    width: 164 * 0.7, // 70% of original svg file size.
    aspectRatio: 138 / 32, // width / height of original file size.
  },
})

async function delay(ms: number) {
  return new Promise<void>(resolve => setTimeout(resolve, ms))
}

type Provider = "apple" | "google"

function useSignIn() {
  const auth = useAuth()

  const [provider, setProvider] = useState<Provider | null>(null)
  const [isPending, setIsPending] = useState(false)

  async function signIn(_provider: Provider) {
    if (isPending) {
      return
    }
    setIsPending(true)
    setProvider(_provider)
    try {
      // Apple and other providers will be handled later.
      if (_provider !== "google") {
        await delay(2000)
        return
      }
      await auth.signIn()
    }
    catch (error) {
      console.error(error)
      Alert.alert("Auth failed", "Something went wrong. Please try again.")
    }
    finally {
      setIsPending(false)
      setProvider(null)
    }
  }

  return { signIn, provider, isPending }
}

export default function SignInScreen() {
  const { signIn, provider, isPending } = useSignIn()
  return (
    <View className="flex-1 bg-black px-6 pt-safe-offset-8 pb-safe">
      <StatusBar style="light" />
      <GlowBackground />
      <View className="items-center">
        <Image
          source={logo}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="Sneeva"
        />
      </View>
      <View className="flex-1 items-center justify-center">
        <View
          role="heading"
          className="items-center"
          accessible={true}
        >
          <Text className="text-white text-[2.75rem] font-black tracking-tighter">
            Move better
          </Text>
          <Text className={cn(
            "-mt-4.5 font-serif italic text-green-200",
            "text-[2.75rem] leading-tight tracking-tighter",
          )}
          >
            feel better
          </Text>
        </View>
      </View>
      <View className="gap-3">
        <Button
          variant="outline"
          className="border-white/20 bg-white/5"
          disabled={isPending}
          onPress={async () => signIn("google")}
        >
          {isPending && provider === "google"
            ? <ActivityIndicator size={22} className="text-neutral-400" />
            : <GoogleLogo />
          }
          <Text className="text-base text-white">Continue with Google</Text>
        </Button>
        <Button
          variant="outline"
          className="border-white/20 bg-white/5"
          disabled={isPending}
          onPress={async () => signIn("apple")}
        >
          {isPending && provider === "apple"
            ? <ActivityIndicator size={22} className="text-neutral-400" />
            : <AppleLogo color="white" />
          }
          <Text className="text-base text-white">Continue with Apple</Text>
        </Button>
      </View>
      <View className="mt-7">
        <Text className="text-center text-sm text-neutral-400">
          By continuing, you agree to our
          {"\n"}
          <Link
            href="/"
            className="font-medium text-neutral-200 underline"
          >
            Terms of Service
          </Link>
          {" and "}
          <Link
            href="/"
            className="font-medium text-neutral-200 underline"
          >
            Privacy Policy
          </Link>
          .
        </Text>
      </View>
    </View>
  )
}
