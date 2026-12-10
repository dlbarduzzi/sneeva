import type { MockRedFlag } from "@/features/assessment/mock/questions"

import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Fragment, useEffect } from "react"
import { router, Stack, useLocalSearchParams } from "expo-router"
import { BackHandler, Linking, ScrollView, View } from "react-native"

import {
  IconAlertTriangle,
  IconPhone,
  IconStethoscope,
} from "@tabler/icons-react-native"

import { Icon } from "@/components/ui/icon"
import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"
import { ListRow, ListSection } from "@/components/ui/list"

import { mockRegions } from "@/features/assessment/mock/regions"
import { getMockModules } from "@/features/assessment/mock/modules"
import { getMockSession } from "@/features/assessment/mock/session"
import { HeaderBackButton } from "@/features/assessment/components/header-back-button"

import {
  formatAnswer,
  getMockAssessment,
  getMockRedFlag,
} from "@/features/assessment/mock/questions"

function goHome() {
  router.dismissTo("/")
}

function RedFlagResult({ redFlag }: { redFlag: MockRedFlag }) {
  const isEmergency = redFlag.urgency === "emergency"

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      goHome()
      return true
    })
    return () => subscription.remove()
  }, [])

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

function SummaryResult({ id }: { id: string }) {
  const insets = useSafeAreaInsets()
  const session = getMockSession(id)
  const answers = session.answers ?? []

  const region = mockRegions.find(r => r.id === session.regionId)
  const modules = getMockModules(answers)
  const assessment = getMockAssessment(id)

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerLeft: () => (
            <HeaderBackButton label="Back" onPress={() => router.back()} />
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
        <View className="gap-2">
          <Text
            role="heading"
            className="px-1 text-sm font-medium text-muted-foreground"
          >
            Recommended modules
          </Text>
          <ListSection>
            {modules.map(module => (
              <ListRow key={module.id} className="gap-0.5">
                <Text className="font-medium">{module.title}</Text>
                <Text className="text-sm text-muted-foreground">
                  {module.kind === "exercise" ? "Exercise" : "Education"}
                </Text>
              </ListRow>
            ))}
          </ListSection>
        </View>
        <View className="gap-2">
          <Text role="heading" className="px-1 text-sm font-medium text-muted-foreground">
            Your answers
          </Text>
          <ListSection>
            {region ? (
              <ListRow className="gap-0.5">
                <Text className="text-sm text-muted-foreground">Main pain area</Text>
                <Text className="font-medium">{region.label}</Text>
              </ListRow>
            ) : null}
            {answers.map(({ questionId, answer }) => {
              const question = assessment.questions[questionId]
              if (!question) {
                return null
              }
              return (
                <ListRow key={questionId} className="gap-0.5">
                  <Text className="text-sm text-muted-foreground">{question.prompt}</Text>
                  <Text className="font-medium">{formatAnswer(question, answer)}</Text>
                </ListRow>
              )
            })}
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

  const { id, redFlag: redFlagId } = useLocalSearchParams<{
    id: string
    redFlag?: string
  }>()

  const redFlag = redFlagId !== undefined ? getMockRedFlag(redFlagId) : undefined

  if (!redFlag) {
    return <SummaryResult id={id} />
  }

  return (
    <View
      className="flex-1 bg-background px-5"
      style={{
        paddingTop: insets.top,
        paddingBottom: insets.bottom + 12,
      }}
    >
      <RedFlagResult redFlag={redFlag} />
    </View>
  )
}
