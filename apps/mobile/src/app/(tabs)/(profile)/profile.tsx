import Constants from "expo-constants"

import { View } from "react-native"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"
import { Screen } from "@/components/ui/screen"
import { ListRow, ListSection } from "@/components/ui/list"

import { useAuth } from "@/lib/auth"

export default function ProfileScreen() {
  const { user, signOut } = useAuth()

  // Tabs are only reachable while signed in (see Stack.Protected in the root layout).
  if (!user) {
    return null
  }

  const fullName = `${user.firstName} ${user.lastName}`
  const version = Constants.expoConfig?.version ?? "Unknown"

  return (
    <Screen title="Profile">
      <View className="items-center gap-3">
        {/* Avatar placeholder until users can upload an image. */}
        <View
          accessibilityLabel={`${fullName} avatar`}
          className="size-24 rounded-full bg-neutral-300"
        />
        <View className="items-center gap-0.5">
          <Text className="text-xl font-semibold">{fullName}</Text>
          <Text variant="secondary">{user.email}</Text>
        </View>
      </View>
      <ListSection>
        <ListRow className="flex-row items-center justify-between gap-4">
          <Text>Name</Text>
          <Text variant="secondary">{fullName}</Text>
        </ListRow>
        <ListRow className="flex-row items-center justify-between gap-4">
          <Text>Email</Text>
          <Text variant="secondary">{user.email}</Text>
        </ListRow>
      </ListSection>
      <ListSection>
        <ListRow className="flex-row items-center justify-between gap-4">
          <Text>Version</Text>
          <Text variant="secondary">{version}</Text>
        </ListRow>
      </ListSection>
      <Button variant="outline" onPress={signOut}>
        <Text className="text-red-600">Sign out</Text>
      </Button>
    </Screen>
  )
}
