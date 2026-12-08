import { View } from "react-native"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"
import { Screen } from "@/components/ui/screen"

import { ApiStatus } from "@/components/api-status"

export default function HomeScreen() {
  return (
    <Screen title="Home">
      <View className="gap-1">
        <Text
          role="heading"
          className="text-xl font-semibold"
        >
          Welcome to Sneeva
        </Text>
        <Text variant="secondary">
          This is the Home tab.
        </Text>
      </View>
      <View className="gap-3">
        <Button>
          <Text>Primary</Text>
        </Button>
        <Button variant="outline">
          <Text>Secondary</Text>
        </Button>
      </View>
      <ApiStatus />
    </Screen>
  )
}
