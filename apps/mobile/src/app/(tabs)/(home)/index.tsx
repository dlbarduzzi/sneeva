import type { Href } from "expo-router"
import type { AssessmentListItem } from "@/features/assessment/types"

import { cn } from "cn"
import { Link, router, useFocusEffect } from "expo-router"
import { useCallback, useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { AppState, Pressable, View } from "react-native"
import { IconBodyScan, IconChevronRight } from "@tabler/icons-react-native"

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { Text } from "@/components/ui/text"
import { Icon } from "@/components/ui/icon"
import { Button } from "@/components/ui/button"
import { Screen } from "@/components/ui/screen"
import { Progress } from "@/components/ui/progress"
import { ListSection } from "@/components/ui/list"

import { useTRPC } from "@/lib/trpc"
import { formatShortDate } from "@/features/assessment/answer"
import { ErrorState, LoadingState } from "@/features/assessment/components/load-state"

function startAssessment(): void {
  router.push("/assessment/new")
}

function InProgressCard({ assessment }: { assessment: AssessmentListItem }) {
  const answered = assessment.progress?.answered ?? 0
  const total = Math.max(assessment.progress?.estimatedTotal ?? 0, answered)
  return (
    <Card>
      <CardHeader>
        <Text className="text-sm font-medium text-primary">
          In progress
        </Text>
        <CardTitle>{assessment.regionLabel}</CardTitle>
        <CardDescription>
          {`Started ${formatShortDate(assessment.startedAt)}`}
        </CardDescription>
      </CardHeader>
      <View className="gap-2">
        <Progress
          value={total > 0 ? (answered / total) * 100 : 0}
          aria-label="Assessment progress"
        />
        <Text className="text-sm text-muted-foreground">
          {`${answered} of ${total} questions answered`}
        </Text>
      </View>
      <Button onPress={() => router.push(`/assessment/${assessment.id}`)}>
        <Text>Resume</Text>
      </Button>
    </Card>
  )
}

function StartCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Start an assessment</CardTitle>
        <CardDescription>
          Answer a few questions about your pain to get modules picked for you.
        </CardDescription>
      </CardHeader>
      <Button onPress={startAssessment}>
        <Text>Start assessment</Text>
      </Button>
    </Card>
  )
}

function pastHref(assessment: AssessmentListItem): Href {
  return { pathname: "/assessment/[id]/result", params: { id: assessment.id } }
}

const URGENCY_LABELS: Record<NonNullable<AssessmentListItem["urgency"]>, string> = {
  emergency: "Emergency care advised",
  same_day: "Same-day visit advised",
  see_doctor: "Doctor visit advised",
}

function PastRow({ assessment }: { assessment: AssessmentListItem }) {
  const isFlagged = assessment.status === "red_flagged"

  const date = formatShortDate(assessment.finishedAt ?? assessment.startedAt)
  const status = isFlagged ? URGENCY_LABELS[assessment.urgency ?? "see_doctor"] : "Completed"
  const region = assessment.regionLabel

  return (
    <Link href={pastHref(assessment)} asChild>
      <Pressable
        role="button"
        aria-label={`${region}, ${status}, ${date}`}
        className={cn(
          "-ml-4 min-h-11 flex-row items-center gap-3",
          "bg-card px-4 py-3 active:bg-muted",
        )}
      >
        <View className="flex-1 gap-0.5">
          <Text numberOfLines={1} className="font-medium">{region}</Text>
          <Text
            numberOfLines={1}
            className={isFlagged
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
            }
          >
            {status}
          </Text>
        </View>
        <Text className="text-sm text-muted-foreground">{date}</Text>
        <Icon
          as={IconChevronRight}
          size={18}
          className="text-muted-foreground"
        />
      </Pressable>
    </Link>
  )
}

function EmptyState() {
  return (
    <View className="items-center gap-4 px-4 py-10">
      <Icon as={IconBodyScan} size={40} className="text-primary" />
      <View className="items-center gap-2">
        <Text role="heading" className="text-center text-xl font-semibold">
          No assessments yet
        </Text>
        <Text className="max-w-72 text-center text-muted-foreground">
          Answer a few questions about your pain to get modules picked for you.
        </Text>
      </View>
      <Button className="self-stretch" onPress={startAssessment}>
        <Text>Start assessment</Text>
      </Button>
    </View>
  )
}

function useToday(): Date {
  const [today, setToday] = useState(() => new Date())
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setToday(new Date())
      }
    })
    return () => subscription.remove()
  }, [])
  return today
}

function TodayHeader() {
  const today = useToday()

  const date = today.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
  })

  const weekday = today.toLocaleDateString(undefined, { weekday: "long" })

  return (
    <View
      accessible
      role="heading"
      aria-label={`${weekday}, ${date}`}
      className="mt-4"
    >
      <Text className="text-[13px] font-semibold tracking-wide text-muted-foreground uppercase">
        {date}
      </Text>
      <Text className="text-[34px] leading-[41px] font-bold">
        {weekday}
      </Text>
    </View>
  )
}

export default function HomeScreen() {
  const trpc = useTRPC()
  const list = useQuery(trpc.assessment.list.queryOptions())
  const { refetch } = list

  useFocusEffect(useCallback(() => {
    void refetch()
  }, [refetch]))

  const items = list.data ?? []
  const inProgress = items.find(a => a.status === "in_progress")
  const past = items.filter(a => a.status !== "in_progress")
  const isEmpty = items.length === 0

  return (
    <Screen title="Home" header={<TodayHeader />}>
      {list.isPending ? (
        <LoadingState />
      ) : list.isError ? (
        <ErrorState
          message="Couldn't load your assessments. Check your connection and try again."
          onRetry={() => void refetch()}
        />
      ) : isEmpty ? (
        <EmptyState />
      ) : (
        <>
          {inProgress === undefined
            ? <StartCard />
            : <InProgressCard assessment={inProgress} />
          }
          {past.length > 0 && (
            <View className="gap-2">
              <Text
                role="heading"
                className="px-1 text-sm font-medium text-muted-foreground"
              >
                Past assessments
              </Text>
              <ListSection>
                {past.map(a => <PastRow key={a.id} assessment={a} />)}
              </ListSection>
            </View>
          )}
        </>
      )}
    </Screen>
  )
}
