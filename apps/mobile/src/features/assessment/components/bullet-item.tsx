import { View } from "react-native"

import { Text } from "@/components/ui/text"

function BulletItem({ children }: { children: string }) {
  return (
    <View className="flex-row gap-2">
      <Text aria-hidden className="text-sm text-muted-foreground">•</Text>
      <Text className="flex-1 text-sm">{children}</Text>
    </View>
  )
}

export { BulletItem }
