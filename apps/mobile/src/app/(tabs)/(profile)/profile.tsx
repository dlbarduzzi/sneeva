import Constants from "expo-constants"

import { Image } from "expo-image"
import { StyleSheet, View } from "react-native"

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

  const version = Constants.expoConfig?.version ?? "Unknown"

  return (
    <Screen title="Profile">
      <View className="items-center gap-3">
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={`${user.name} avatar`}
          className="size-24 overflow-hidden rounded-full bg-neutral-300"
        >
          {user.image !== null && user.image !== "" ? (
            <Image
              source={{ uri: user.image }}
              contentFit="cover"
              transition={150}
              style={StyleSheet.absoluteFill}
            />
          ) : null}
        </View>
        <View className="items-center gap-0.5">
          <Text className="text-xl font-semibold">{user.name}</Text>
          <Text className="text-muted-foreground">{user.email}</Text>
        </View>
      </View>
      <ListSection>
        <ListRow className="flex-row items-center justify-between gap-4">
          <Text>Name</Text>
          <Text className="text-muted-foreground">{user.name}</Text>
        </ListRow>
        <ListRow className="flex-row items-center justify-between gap-4">
          <Text>Email</Text>
          <Text className="text-muted-foreground">{user.email}</Text>
        </ListRow>
      </ListSection>
      <ListSection>
        <ListRow className="flex-row items-center justify-between gap-4">
          <Text>Version</Text>
          <Text className="text-muted-foreground">{version}</Text>
        </ListRow>
      </ListSection>
      <Button
        variant="outline"
        onPress={() => void signOut()}
      >
        <Text className="text-destructive">Sign out</Text>
      </Button>
    </Screen>
  )
}
