import type { MockDashboardScenario } from "@/features/assessment/mock/dashboard"

import Constants from "expo-constants"

import { Image } from "expo-image"
import { Link } from "expo-router"
import { IconChevronRight } from "@tabler/icons-react-native"
import { useState } from "react"
import { Alert, Pressable, StyleSheet, View } from "react-native"

import { Text } from "@/components/ui/text"
import { Icon } from "@/components/ui/icon"
import { Button } from "@/components/ui/button"
import { Screen } from "@/components/ui/screen"
import { Spinner } from "@/components/ui/spinner"
import { ListRow, ListSection } from "@/components/ui/list"

import { ApiStatus } from "@/components/api-status"
import { useAuth } from "@/lib/auth"
import { ViewToggle } from "@/features/assessment/components/view-toggle"

import {
  setMockDashboardScenario,
  useMockDashboardScenario,
} from "@/features/assessment/mock/dashboard"

const SCENARIO_OPTIONS: { value: MockDashboardScenario, label: string }[] = [
  { value: "sample", label: "Sample" },
  { value: "empty", label: "Empty" },
]

function useDeleteAccount() {
  const { signIn, deleteAccount } = useAuth()
  const [isDeleting, setIsDeleting] = useState(false)

  function showFailure() {
    Alert.alert("Couldn't delete your account", "Check your connection and try again.")
  }

  async function run(afterSignIn: boolean) {
    setIsDeleting(true)
    try {
      if (afterSignIn) {
        await signIn()
      }
      const result = await deleteAccount()
      if (result === "needs_sign_in") {
        if (afterSignIn) {
          showFailure()
          return
        }
        Alert.alert(
          "Sign in again",
          "For your security, sign in again before you delete your account.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Sign in", onPress: () => void run(true) },
          ],
        )
      }
    }
    catch (error) {
      console.error(error)
      showFailure()
    }
    finally {
      setIsDeleting(false)
    }
  }

  function confirmDelete() {
    Alert.alert(
      "Delete your account?",
      "This permanently deletes your account and all your assessments. You can't undo this.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => void run(false) },
      ],
    )
  }

  return { confirmDelete, isDeleting }
}

function DeveloperSection() {
  const scenario = useMockDashboardScenario()
  return (
    <View className="gap-4 pt-4">
      <Text
        role="heading"
        className="px-4 text-sm text-muted-foreground"
      >
        Developer
      </Text>
      <ListSection>
        <Link href="/design-system" asChild>
          <Pressable
            role="link"
            className="-ml-4 min-h-11 flex-row items-center justify-between gap-4 bg-card px-4 py-3 active:bg-muted"
          >
            <Text>Design system</Text>
            <Icon as={IconChevronRight} size={18} className="text-muted-foreground" />
          </Pressable>
        </Link>
        <ListRow
          accessible={false}
          className="flex-row items-center justify-between gap-4"
        >
          <Text>Home data</Text>
          <ViewToggle
            label="Mock home data"
            options={SCENARIO_OPTIONS}
            value={scenario}
            onValueChange={setMockDashboardScenario}
          />
        </ListRow>
      </ListSection>
      <ApiStatus />
    </View>
  )
}

export default function ProfileScreen() {
  const { user, signOut } = useAuth()
  const { confirmDelete, isDeleting } = useDeleteAccount()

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
          className="size-24 overflow-hidden rounded-full bg-muted"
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
        variant="secondary"
        onPress={() => void signOut()}
      >
        <Text>Sign out</Text>
      </Button>
      <ListSection>
        <Pressable
          role="button"
          disabled={isDeleting}
          onPress={confirmDelete}
          className="-ml-4 min-h-11 flex-row items-center justify-between gap-4 bg-card px-4 py-3 active:bg-muted"
        >
          <Text className="text-destructive">
            {isDeleting ? "Deleting account…" : "Delete account"}
          </Text>
          {isDeleting ? <Spinner size="small" /> : null}
        </Pressable>
      </ListSection>
      {__DEV__ && <DeveloperSection />}
    </Screen>
  )
}
