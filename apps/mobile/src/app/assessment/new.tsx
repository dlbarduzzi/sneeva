import type { BodyView } from "@/features/assessment/components/body-figure"

import { cn } from "cn"
import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { IconMapPin } from "@tabler/icons-react-native"
import { router, Stack } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Icon } from "@/components/ui/icon"
import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

import { BodyFigure } from "@/features/assessment/components/body-figure"
import { ViewToggle } from "@/features/assessment/components/view-toggle"
import { regionSchema } from "@sneeva/validators/assessment"

import { useTRPC } from "@/lib/trpc"
import { getErrorCode } from "@/lib/api-error"
import { ErrorState, LoadingState } from "@/features/assessment/components/load-state"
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

  const trpc = useTRPC()
  const queryClient = useQueryClient()

  const [view, setView] = useState<BodyView>("back")
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined)

  const regionsQuery = useQuery(trpc.assessment.regions.queryOptions())
  const start = useMutation(trpc.assessment.start.mutationOptions({
    onSuccess: ({ id }) => {
      void queryClient.invalidateQueries({ queryKey: trpc.assessment.list.queryKey() })
      router.replace({ pathname: "/assessment/[id]", params: { id } })
    },
  }))

  const regions = regionsQuery.data ?? []
  const selected = regions.find(r => r.id === selectedId)
  const canContinue = selected?.available === true
  const startError = start.isError
    ? getErrorCode(start.error) === "PRECONDITION_FAILED"
      ? "This area needs a newer version of the app. Update Sneeva to continue."
      : "Couldn't start the assessment. Check your connection and try again."
    : undefined

  function handleContinue() {
    const region = regionSchema.safeParse(selected?.id)
    if (!canContinue || !region.success || start.isPending) {
      return
    }
    start.mutate({ region: region.data })
  }

  const header = (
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
  )

  if (regionsQuery.isPending) {
    return (
      <>
        {header}
        <LoadingState />
      </>
    )
  }

  if (regionsQuery.isError) {
    return (
      <>
        {header}
        <ErrorState onRetry={() => void regionsQuery.refetch()} />
      </>
    )
  }

  return (
    <View className="flex-1 bg-background">
      {header}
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
          regions={regions}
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
        className="gap-3 bg-background px-5 pt-3"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        {startError !== undefined ? (
          <Text aria-live="polite" className="text-center text-sm text-destructive">
            {startError}
          </Text>
        ) : null}
        <Button
          size="lg"
          disabled={!canContinue}
          aria-busy={start.isPending}
          onPress={handleContinue}
        >
          {start.isPending
            ? <Spinner aria-label="Starting" />
            : <Text>Continue</Text>
          }
        </Button>
      </View>
    </View>
  )
}
