import type { Href } from "expo-router"
import type { MockAssessmentSummary } from "@/features/assessment/mock/dashboard"

import { cn } from "cn"
import { Link, router } from "expo-router"
import { useEffect, useState } from "react"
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

import { mockRegions } from "@/features/assessment/mock/regions"
import { MOCK_MAX_STEPS } from "@/features/assessment/mock/questions"

import {
  formatShortDate,
  getMockDashboard,
  useMockDashboardScenario,
} from "@/features/assessment/mock/dashboard"

function regionLabel(regionId: string): string {
  return mockRegions.find(r => r.id === regionId)?.label ?? "Unknown area"
}

function startAssessment(): void {
  router.push("/assessment/new")
}

function InProgressCard({ assessment }: { assessment: MockAssessmentSummary }) {
  const answered = assessment.answeredCount ?? 0
  return (
    <Card>
      <CardHeader>
        <Text className="text-sm font-medium text-primary">
          In progress
        </Text>
        <CardTitle>{regionLabel(assessment.regionId)}</CardTitle>
        <CardDescription>
          {`Started ${formatShortDate(assessment.startedAt)}`}
        </CardDescription>
      </CardHeader>
      <View className="gap-2">
        <Progress
          value={(answered / MOCK_MAX_STEPS) * 100}
          aria-label="Assessment progress"
        />
        <Text className="text-sm text-muted-foreground">
          {`${answered} of ${MOCK_MAX_STEPS} questions answered`}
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

function pastHref(assessment: MockAssessmentSummary): Href {
  return {
    pathname: "/assessment/[id]/result",
    params: assessment.redFlagId === undefined
      ? { id: assessment.id }
      : { id: assessment.id, redFlag: assessment.redFlagId },
  }
}

function PastRow({ assessment }: { assessment: MockAssessmentSummary }) {
  const isFlagged = assessment.status === "red_flagged"

  const date = formatShortDate(assessment.finishedAt ?? assessment.startedAt)
  const status = isFlagged ? "Doctor visit advised" : "Completed"
  const region = regionLabel(assessment.regionId)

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
  const scenario = useMockDashboardScenario()
  const { inProgress, past } = getMockDashboard(scenario)
  const isEmpty = inProgress === undefined && past.length === 0

  return (
    <Screen title="Home" header={<TodayHeader />}>
      {isEmpty ? (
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
