import Constants from "expo-constants"

import { ScrollView } from "react-native"

import { Text } from "@/components/ui/text"
import { ListRow, ListSection } from "@/components/ui/list"

export default function SettingsScreen() {
  const version = Constants.expoConfig?.version ?? "Unknown"

  return (
    <ScrollView
      className="flex-1 bg-neutral-100"
      contentContainerClassName="gap-6 p-4"
      contentInsetAdjustmentBehavior="automatic"
    >
      <ListSection>
        <ListRow className="flex-row items-center justify-between gap-4">
          <Text>Version</Text>
          <Text variant="secondary">{version}</Text>
        </ListRow>
      </ListSection>
    </ScrollView>
  )
}
