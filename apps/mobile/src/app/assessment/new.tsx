import type { BodyView } from "@/features/assessment/components/body-figure"

import { cn } from "cn"
import { useState } from "react"
import { IconMapPin } from "@tabler/icons-react-native"
import { router, Stack } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Icon } from "@/components/ui/icon"
import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"

import { BodyFigure } from "@/features/assessment/components/body-figure"
import { ViewToggle } from "@/features/assessment/components/view-toggle"
import { mockRegions } from "@/features/assessment/mock/regions"
import { saveMockSession } from "@/features/assessment/mock/session"
import { HeaderBackButton } from "@/features/assessment/components/header-back-button"

const VIEW_OPTIONS: { value: BodyView, label: string }[] = [
  {
    value: "front",
    label: "Front",
  },
  {
    value: "back",
    label: "Back",
  },
]

export default function NewAssessmentScreen() {
  const insets = useSafeAreaInsets()
  const headerHeight = useHeaderHeight()

  const [view, setView] = useState<BodyView>("back")
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined)

  const selected = mockRegions.find(r => r.id === selectedId)
  const canContinue = selected?.available === true

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerLeft: () => (
            <HeaderBackButton
              label="Leave assessment"
              onPress={() => router.back()}
            />
          ),
        }}
      />
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="never"
        contentContainerClassName="grow gap-4 px-5 pb-1"
        contentContainerStyle={{ paddingTop: headerHeight + 8 }}
      >
        <View className="gap-2">
          <Text
            role="heading"
            className="text-[28px] leading-[34px] font-bold"
          >
            Where is your main pain?
          </Text>
          <Text className="text-muted-foreground">
            Tap where you feel it most.
          </Text>
        </View>
        <BodyFigure
          view={view}
          regions={mockRegions}
          selectedId={selectedId}
          onSelect={setSelectedId}
          className="min-h-[320px] flex-1"
        />
        <ViewToggle
          label="Body view"
          options={VIEW_OPTIONS}
          value={view}
          onValueChange={setView}
        />
        <View
          aria-live="polite"
          className={cn(
            "h-12 flex-row items-center gap-2.5 rounded-xl",
            "border border-border bg-card px-3.5",
          )}
        >
          <Icon
            as={IconMapPin}
            size={18}
            className={canContinue ? "text-primary" : "text-muted-foreground"}
          />
          {selected === undefined ? (
            <Text numberOfLines={1} className="flex-1 text-sm text-muted-foreground">
              No area selected yet
            </Text>
          ) : selected.available ? (
            <>
              <Text numberOfLines={1} className="shrink text-sm font-medium">
                {selected.label}
              </Text>
              <Text className="text-sm text-muted-foreground">Primary area</Text>
            </>
          ) : (
            <>
              <Text
                numberOfLines={1}
                className="shrink text-sm font-medium"
              >
                {selected.label}
              </Text>
              <Text className="text-sm text-muted-foreground">Coming soon</Text>
            </>
          )}
        </View>
      </ScrollView>
      <View
        className="bg-background px-5 pt-3"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <Button
          size="lg"
          disabled={!canContinue}
          onPress={() => {
            if (selectedId !== undefined) {
              saveMockSession("demo", { regionId: selectedId })
            }
            router.push("/assessment/demo")
          }}
        >
          <Text>Continue</Text>
        </Button>
      </View>
    </View>
  )
}
