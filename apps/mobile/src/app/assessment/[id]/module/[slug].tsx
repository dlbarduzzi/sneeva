import { ScrollView, View } from "react-native"
import { useQuery } from "@tanstack/react-query"
import { useLocalSearchParams } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Text } from "@/components/ui/text"
import { ListRow, ListSection } from "@/components/ui/list"

import { useTRPC } from "@/lib/trpc"
import { BulletItem } from "@/features/assessment/components/bullet-item"
import { ExerciseVideos } from "@/features/assessment/components/exercise-video"
import { ErrorState, LoadingState } from "@/features/assessment/components/load-state"

export default function ModuleScreen() {
  const insets = useSafeAreaInsets()
  const trpc = useTRPC()
  const { id, slug } = useLocalSearchParams<{ id: string, slug: string }>()

  const result = useQuery(trpc.assessment.result.queryOptions({ id }))

  if (result.isPending) {
    return <LoadingState />
  }

  if (result.isError) {
    return <ErrorState onRetry={() => void result.refetch()} />
  }

  const module = result.data.status === "completed"
    ? result.data.modules.find(m => m.id === slug)
    : undefined

  if (module === undefined || module.body === null) {
    return <ErrorState title="Module not found" message="It isn't part of this assessment's results." />
  }

  const { intro, steps, amount, stopIf, videos } = module.body
  const isExercise = module.kind === "exercise"

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="gap-6 px-5 pt-2"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
    >
      <View className="gap-2">
        <Text className="text-sm font-medium text-primary">
          {isExercise ? "Exercise" : "Education"}
        </Text>
        <Text role="heading" className="text-[28px] leading-[34px] font-bold">
          {module.title}
        </Text>
        <Text className="text-muted-foreground">{intro}</Text>
      </View>
      <ExerciseVideos videos={videos} />
      {amount !== null ? (
        <View className="gap-1 rounded-2xl bg-accent p-4">
          <Text role="heading" className="font-semibold text-accent-foreground">How much</Text>
          <Text className="text-accent-foreground">{amount}</Text>
        </View>
      ) : null}
      <View className="gap-2">
        <Text role="heading" className="px-1 text-sm font-medium text-muted-foreground">
          {isExercise ? "How to do it" : "What to try"}
        </Text>
        <ListSection>
          {steps.map((step, index) => (
            <ListRow key={step} className="flex-row justify-start gap-3">
              {isExercise ? (
                <Text className="w-5 font-semibold text-primary tabular-nums">{index + 1}</Text>
              ) : null}
              <Text className="flex-1">{step}</Text>
            </ListRow>
          ))}
        </ListSection>
      </View>
      {stopIf.length > 0 ? (
        <View className="gap-2">
          <Text role="heading" className="px-1 text-sm font-medium text-destructive">
            Stop if
          </Text>
          <ListSection>
            <ListRow className="gap-2">
              {stopIf.map(item => <BulletItem key={item}>{item}</BulletItem>)}
            </ListRow>
          </ListSection>
        </View>
      ) : null}
    </ScrollView>
  )
}
