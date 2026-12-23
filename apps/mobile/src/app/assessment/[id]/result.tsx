import type {
  AssessmentModule,
  CompletedResult,
  Referral,
  ResultMessage,
  SafetyNet,
} from "@/features/assessment/types"

import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Fragment, useCallback } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link, router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router"
import { BackHandler, Linking, Pressable, ScrollView, View } from "react-native"

import {
  IconAlertTriangle,
  IconChevronRight,
  IconPhone,
  IconStethoscope,
} from "@tabler/icons-react-native"

import { Icon } from "@/components/ui/icon"
import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"
import { ListRow, ListSection } from "@/components/ui/list"

import { useTRPC } from "@/lib/trpc"
import { getErrorCode } from "@/lib/api-error"
import { BulletItem } from "@/features/assessment/components/bullet-item"
import { HeaderBackButton } from "@/features/assessment/components/header-back-button"
import { ErrorState, LoadingState } from "@/features/assessment/components/load-state"

function goHome() {
  router.dismissTo("/")
}

// Only while focused: a module opened from here must go back to the result.
function useBackGoesHome() {
  useFocusEffect(useCallback(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      goHome()
      return true
    })
    return () => subscription.remove()
  }, []))
}

function RedFlagResult({ redFlag }: { redFlag: Referral }) {
  const isEmergency = redFlag.urgency === "emergency"
  useBackGoesHome()

  return (
    <Fragment>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
      <View className="flex-1 items-center justify-center gap-4">
        <Icon
          as={isEmergency ? IconAlertTriangle : IconStethoscope}
          size={56}
          strokeWidth={1.5}
          className={isEmergency ? "text-destructive" : "text-primary"}
        />
        <View className="items-center gap-2">
          <Text
            role="heading"
            className="text-center text-[28px] leading-[34px] font-bold"
          >
            {redFlag.title}
          </Text>
          <Text className="max-w-80 text-center text-muted-foreground">
            {redFlag.message}
          </Text>
        </View>
      </View>
      <View className="gap-3">
        {isEmergency ? (
          <Fragment>
            <Button
              size="lg"
              variant="destructive"
              onPress={() => void Linking.openURL("tel:911")}
            >
              <Icon as={IconPhone} />
              <Text>Call 911</Text>
            </Button>
            <Button size="lg" variant="ghost" onPress={goHome}>
              <Text>Back to home</Text>
            </Button>
          </Fragment>
        ) : (
          <Button size="lg" onPress={goHome}>
            <Text>Back to home</Text>
          </Button>
        )}
      </View>
    </Fragment>
  )
}

function SectionHeading({ title }: { title: string }) {
  return (
    <Text role="heading" className="px-1 text-sm font-medium text-muted-foreground">
      {title}
    </Text>
  )
}

function MessageSection({ title, messages }: { title: string, messages: ResultMessage[] }) {
  if (messages.length === 0) {
    return null
  }
  return (
    <View className="gap-2">
      <SectionHeading title={title} />
      <ListSection>
        {messages.map(message => (
          <ListRow key={message.id} className="gap-1">
            <Text className="font-medium">{message.title}</Text>
            <Text className="text-sm text-muted-foreground">{message.text}</Text>
          </ListRow>
        ))}
      </ListSection>
    </View>
  )
}

function ModuleRow({ assessmentId, module }: { assessmentId: string, module: AssessmentModule }) {
  if (module.body === null) {
    return (
      <ListRow>
        <Text className="font-medium">{module.title}</Text>
      </ListRow>
    )
  }
  return (
    <Link
      href={{
        pathname: "/assessment/[id]/module/[slug]",
        params: { id: assessmentId, slug: module.id },
      }}
      asChild
    >
      <Pressable
        role="button"
        aria-label={module.title}
        className="-ml-4 min-h-11 flex-row items-center gap-3 bg-card px-4 py-3 active:bg-muted"
      >
        <Text className="flex-1 font-medium">{module.title}</Text>
        <Icon as={IconChevronRight} size={18} className="text-muted-foreground" />
      </Pressable>
    </Link>
  )
}

function ModuleSection({
  title,
  assessmentId,
  modules,
}: { title: string, assessmentId: string, modules: AssessmentModule[] }) {
  if (modules.length === 0) {
    return null
  }
  return (
    <View className="gap-2">
      <SectionHeading title={title} />
      <ListSection>
        {modules.map(module => <ModuleRow key={module.id} assessmentId={assessmentId} module={module} />)}
      </ListSection>
    </View>
  )
}

function SafetyNetSection({ safetyNet }: { safetyNet: SafetyNet }) {
  const groups = [
    { title: "Call 911 or go to an emergency department", items: safetyNet.emergency },
    { title: "Get seen the same day", items: safetyNet.sameDay },
  ]
  return (
    <View className="gap-2">
      <SectionHeading title="Get help if any of these start" />
      <ListSection>
        {groups.map(({ title, items }, index) => (
          <ListRow key={title} className="gap-2">
            <Text className={index === 0 ? "font-medium text-destructive" : "font-medium"}>{title}</Text>
            {items.map(item => <BulletItem key={item}>{item}</BulletItem>)}
          </ListRow>
        ))}
      </ListSection>
    </View>
  )
}

function SummaryResult({ id, result }: { id: string, result: CompletedResult }) {
  const insets = useSafeAreaInsets()
  const { summary, modules, messages, safetyNet } = result
  const followUps = messages.filter(m => m.kind === "follow_up")
  const insights = messages.filter(m => m.kind === "insight")
  useBackGoesHome()

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          gestureEnabled: false,
          headerBackVisible: false,
          headerLeft: () => (
            <HeaderBackButton label="Back to home" onPress={goHome} />
          ),
        }}
      />
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-6 px-5 pt-2 pb-6"
      >
        <View className="gap-2">
          <Text
            role="heading"
            className="text-[28px] leading-[34px] font-bold"
          >
            Your assessment summary
          </Text>
          <Text className="text-muted-foreground">
            Based on your answers, these modules are a good place to start.
          </Text>
        </View>
        <MessageSection title="Worth following up" messages={followUps} />
        <ModuleSection
          title="Recommended exercises"
          assessmentId={id}
          modules={modules.filter(m => m.kind === "exercise")}
        />
        <ModuleSection
          title="Good to know"
          assessmentId={id}
          modules={modules.filter(m => m.kind === "education")}
        />
        <MessageSection title="What your answers suggest" messages={insights} />
        {safetyNet !== null ? <SafetyNetSection safetyNet={safetyNet} /> : null}
        <View className="gap-2">
          <SectionHeading title="Your answers" />
          <ListSection>
            {summary.map(item => (
              <ListRow key={item.id} className="gap-0.5">
                <Text className="text-sm text-muted-foreground">{item.label}</Text>
                <Text className="font-medium">{item.value}</Text>
              </ListRow>
            ))}
          </ListSection>
        </View>
        <Text className="px-1 text-sm text-muted-foreground">
          Sneeva offers general wellness education. It does not diagnose or
          treat any condition, and it is not a substitute for care from a
          doctor. If your pain gets worse or you notice new symptoms, contact
          a doctor.
        </Text>
      </ScrollView>
      <View
        className="gap-3 border-t border-border bg-background px-5 pt-3"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <Button size="lg" onPress={goHome}>
          <Text>Back to home</Text>
        </Button>
        <Button
          size="lg"
          variant="outline"
          onPress={() => {
            goHome()
            router.push("/assessment/new")
          }}
        >
          <Text>Start a new assessment</Text>
        </Button>
      </View>
    </View>
  )
}

export default function AssessmentResultScreen() {
  const insets = useSafeAreaInsets()
  const trpc = useTRPC()
  const { id } = useLocalSearchParams<{ id: string }>()

  const result = useQuery({ ...trpc.assessment.result.queryOptions({ id }), staleTime: 0 })
  const homeHeader = (
    <Stack.Screen
      options={{
        gestureEnabled: false,
        headerBackVisible: false,
        headerLeft: () => <HeaderBackButton label="Back to home" onPress={goHome} />,
      }}
    />
  )

  if (result.isPending) {
    return (
      <>
        {homeHeader}
        <LoadingState />
      </>
    )
  }

  if (result.isError) {
    const code = getErrorCode(result.error)
    return (
      <>
        {homeHeader}
        {code === "NOT_FOUND"
          ? <ErrorState title="Assessment not found" message="It may have been deleted." />
          : code === "CONFLICT"
            ? <ErrorState title="Not finished yet" message="Finish the questions to see your summary." />
            : <ErrorState onRetry={() => void result.refetch()} />}
      </>
    )
  }

  if (result.data.status === "completed") {
    return <SummaryResult id={id} result={result.data} />
  }

  return (
    <View
      className="flex-1 bg-background px-5"
      style={{
        paddingTop: insets.top,
        paddingBottom: insets.bottom + 12,
      }}
    >
      <RedFlagResult redFlag={result.data.referral} />
    </View>
  )
}
