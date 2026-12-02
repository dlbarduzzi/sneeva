import { View } from "react-native"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center gap-1">
      <View>
        <Text className="text-lg font-semibold text-neutral-900">
          Welcome to Sneeva!
        </Text>
      </View>
      <View className="mt-4">
        <Button>
          <Text>Primary</Text>
        </Button>
      </View>
      <View className="mt-2">
        <Button variant="outline">
          <Text>Secondary</Text>
        </Button>
      </View>
    </View>
  )
}
