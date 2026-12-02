import { ScrollView, View } from "react-native"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"

export default function HomeScreen() {
  return (
    <ScrollView
      className="flex-1 bg-neutral-100"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="gap-6 p-4"
    >
      <View className="gap-1">
        <Text role="heading" className="text-xl font-semibold">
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
    </ScrollView>
  )
}
