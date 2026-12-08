import { Link } from "expo-router"
import { View } from "react-native"
import { IconChevronRight } from "@tabler/icons-react-native"

import { Text } from "@/components/ui/text"
import { Icon } from "@/components/ui/icon"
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
        <Text className="text-muted-foreground">
          This is the Home tab.
        </Text>
      </View>
      <Link href="/design-system" asChild>
        <Button variant="outline">
          <Text>Design system</Text>
          <Icon as={IconChevronRight} />
        </Button>
      </Link>
      <ApiStatus />
    </Screen>
  )
}
