import type {
  MockAnswer,
  MockQuestion,
} from "@/features/assessment/mock/questions"

import Animated, { FadeIn } from "react-native-reanimated"

import { useSafeAreaInsets } from "react-native-safe-area-context"
import { BackHandler, ScrollView, View } from "react-native"
import { useCallback, useEffect, useState } from "react"
import { router, Stack, useLocalSearchParams } from "expo-router"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Progress } from "@/components/ui/progress"

import { PainScale } from "@/features/assessment/components/pain-scale"
import { ChoiceOption } from "@/features/assessment/components/choice-option"
import { HeaderBackButton } from "@/features/assessment/components/header-back-button"

import {
  findRedFlag,
  getMockAssessment,
  getNextQuestionId,
  MOCK_MAX_STEPS,
  MOCK_SUBMIT_DELAY_MS,
  toggleMultiChoice,
} from "@/features/assessment/mock/questions"

import { saveMockSession } from "@/features/assessment/mock/session"

function isAnswered(
  answer: MockAnswer | undefined,
): answer is MockAnswer {
  return Array.isArray(answer) ? answer.length > 0 : answer !== undefined
}

function isOptionSelected(
  answer: MockAnswer | undefined,
  optionId: string,
): boolean {
  return Array.isArray(answer) ? answer.includes(optionId) : answer === optionId
}

function nextAnswer(
  question: MockQuestion,
  answer: MockAnswer | undefined,
  optionId: string,
): MockAnswer {
  if (question.type === "multi_choice") {
    return toggleMultiChoice(
      question,
      Array.isArray(answer) ? answer : [],
      optionId,
    )
  }
  return optionId
}

export default function AssessmentQuestionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()

  const insets = useSafeAreaInsets()
  const assessment = getMockAssessment(id)

  const [history, setHistory] = useState<string[]>([assessment.startQuestionId])

  const [answers, setAnswers] = useState<Record<string, MockAnswer>>({})
  const [isSaving, setIsSaving] = useState(false)

  const questionId = history.at(-1)

  const question = questionId !== undefined
    ? assessment.questions[questionId] : undefined

  const answer = questionId !== undefined ? answers[questionId] : undefined
  const progress = (history.length / MOCK_MAX_STEPS) * 100

  const goBack = useCallback(() => {
    if (isSaving) {
      return
    }
    if (history.length > 1) {
      setHistory(h => h.slice(0, -1))
    }
    else {
      router.back()
    }
  }, [history.length, isSaving])

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      goBack()
      return true
    })
    return () => subscription.remove()
  }, [goBack])

  async function handleContinue() {
    if (!question || !isAnswered(answer) || isSaving) {
      return
    }

    setIsSaving(true)
    await new Promise(resolve => setTimeout(resolve, MOCK_SUBMIT_DELAY_MS))
    setIsSaving(false)

    const redFlag = findRedFlag(question, answer)

    if (redFlag !== undefined) {
      router.replace({
        pathname: "/assessment/[id]/result",
        params: { id, redFlag: redFlag.id },
      })
      return
    }

    const nextId = getNextQuestionId(question, answer)

    if (nextId !== undefined) {
      setHistory(h => [...h, nextId])
    }
    else {
      const finalAnswers = { ...answers, [question.id]: answer }
      saveMockSession(id, {
        answers: history.flatMap((questionId) => {
          const value = finalAnswers[questionId]
          return value === undefined ? [] : [{ questionId, answer: value }]
        }),
      })
      router.push({ pathname: "/assessment/[id]/result", params: { id } })
    }
  }

  if (!question) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-5">
        <Stack.Screen options={{ title: "Assessment" }} />
        <Text className="text-center text-muted-foreground">
          This assessment could not be found.
        </Text>
      </View>
    )
  }

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerBackVisible: false,
          headerLeft: () => (
            <HeaderBackButton
              label={history.length > 1 ? "Previous question" : "Back"}
              onPress={goBack}
            />
          ),
          headerTitle: () => (
            <Progress
              value={progress}
              aria-label={`Question ${history.length}`}
              className="h-1.5 w-40"
            />
          ),
        }}
      />
      <ScrollView
        key={question.id}
        className="flex-1"
        contentContainerClassName="gap-8 px-5 pt-4 pb-6"
        contentInsetAdjustmentBehavior="automatic"
      >
        <Animated.View
          entering={FadeIn.duration(200)}
          className="gap-8"
        >
          <View className="gap-2">
            <Text
              role="heading"
              className="text-[28px] leading-[34px] font-bold tracking-tight"
            >
              {question.prompt}
            </Text>
            {question.help !== undefined ? (
              <Text className="text-muted-foreground">
                {question.help}
              </Text>
            ) : null}
          </View>
          {question.type === "yes_no" ? (
            <View
              role="radiogroup"
              aria-label={question.prompt}
              className="flex-row gap-3"
            >
              {([true, false] as const).map(option => (
                <ChoiceOption
                  key={String(option)}
                  label={option ? "Yes" : "No"}
                  selected={answer === option}
                  disabled={isSaving}
                  className="flex-1"
                  labelClassName="text-center"
                  onPress={() => setAnswers(a => ({ ...a, [question.id]: option }))}
                />
              ))}
            </View>
          ) : question.type === "pain_scale" ? (
            <PainScale
              value={typeof answer === "number" ? answer : undefined}
              disabled={isSaving}
              onValueChange={value => setAnswers(a => ({ ...a, [question.id]: value }))}
            />
          ) : (
            <View
              role={question.type === "multi_choice" ? "group" : "radiogroup"}
              aria-label={question.prompt}
              className="gap-3"
            >
              {question.options.map(option => (
                <ChoiceOption
                  key={option.id}
                  label={option.label}
                  selected={isOptionSelected(answer, option.id)}
                  multiple={question.type === "multi_choice"}
                  disabled={isSaving}
                  onPress={() => setAnswers(a => ({
                    ...a,
                    [question.id]: nextAnswer(question, a[question.id], option.id),
                  }))}
                />
              ))}
            </View>
          )}
        </Animated.View>
      </ScrollView>
      <View
        className="border-t border-border bg-background px-5 pt-3"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <Button
          size="lg"
          disabled={!isAnswered(answer)}
          aria-busy={isSaving}
          onPress={() => void handleContinue()}
        >
          {isSaving
            ? <Spinner aria-label="Saving" />
            : <Text>Continue</Text>
          }
        </Button>
      </View>
    </View>
  )
}
