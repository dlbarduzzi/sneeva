import { View } from "react-native"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"

import { useAuth } from "@/lib/auth"

export default function SignInScreen() {
  const { signIn } = useAuth()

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
      <Button onPress={signIn}>
        <Text>Sign in</Text>
      </Button>
    </View>
  )
}
