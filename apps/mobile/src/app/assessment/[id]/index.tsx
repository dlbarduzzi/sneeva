import type { Answer, AssessmentView, QuestionStep } from "@/features/assessment/types"

import Animated, { FadeIn } from "react-native-reanimated"

import { useSafeAreaInsets } from "react-native-safe-area-context"
import { BackHandler, ScrollView, View } from "react-native"
import { useCallback, useEffect, useState } from "react"
import { router, Stack, useLocalSearchParams } from "expo-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Progress } from "@/components/ui/progress"

import { useTRPC } from "@/lib/trpc"
import { getErrorCode } from "@/lib/api-error"
import { PainScale } from "@/features/assessment/components/pain-scale"
import { ChoiceOption } from "@/features/assessment/components/choice-option"
import { HeaderBackButton } from "@/features/assessment/components/header-back-button"
import { ErrorState, LoadingState, UpdateAppState } from "@/features/assessment/components/load-state"
import {
  isAnswered,
  isKnownQuestionType,
  isOptionSelected,
  nextChoiceAnswer,
} from "@/features/assessment/answer"

function showResult(id: string) {
  router.replace({ pathname: "/assessment/[id]/result", params: { id } })
}

function QuestionBody({
  step,
  answer,
  disabled,
  onChange,
}: {
  step: QuestionStep
  answer: Answer | null
  disabled: boolean
  onChange: (answer: Answer) => void
}) {
  const { question } = step
  switch (question.type) {
    case "yes_no":
      return (
        <View role="radiogroup" aria-label={question.prompt} className="flex-row gap-3">
          {([true, false] as const).map(option => (
            <ChoiceOption
              key={String(option)}
              label={option ? "Yes" : "No"}
              selected={answer === option}
              disabled={disabled}
              className="flex-1"
              labelClassName="text-center"
              onPress={() => onChange(option)}
            />
          ))}
        </View>
      )
    case "pain_scale":
      return (
        <PainScale
          value={typeof answer === "number" ? answer : undefined}
          disabled={disabled}
          onValueChange={onChange}
        />
      )
    case "single_choice":
    case "multi_choice":
      return (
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
              disabled={disabled}
              onPress={() => onChange(nextChoiceAnswer(question, answer, option.id))}
            />
          ))}
        </View>
      )
  }
}

export default function AssessmentQuestionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const insets = useSafeAreaInsets()
  const trpc = useTRPC()
  const queryClient = useQueryClient()

  const current = useQuery({ ...trpc.assessment.get.queryOptions({ id }), staleTime: 0, gcTime: 0 })
  const [shown, setShown] = useState<AssessmentView | null>(null)
  const [draft, setDraft] = useState<{ questionId: string, answer: Answer } | null>(null)

  const view = shown ?? current.data
  const step = view?.step

  function show(next: AssessmentView) {
    setShown(next)
    setDraft(null)
    void queryClient.invalidateQueries({ queryKey: trpc.assessment.list.queryKey() })
    if (next.step.kind !== "question") {
      showResult(id)
    }
  }

  function resync() {
    setShown(null)
    setDraft(null)
    void current.refetch()
  }

  const submit = useMutation(trpc.assessment.answer.mutationOptions({
    onSuccess: show,
    onError: (error) => {
      if (getErrorCode(error) === "CONFLICT") {
        resync()
      }
    },
  }))

  const back = useMutation({
    mutationFn: async (questionId: string) =>
      queryClient.fetchQuery({ ...trpc.assessment.back.queryOptions({ id, questionId }), staleTime: 0 }),
    onSuccess: show,
    onError: (error) => {
      if (getErrorCode(error) === "CONFLICT") {
        resync()
      }
    },
  })

  const isBusy = submit.isPending || back.isPending
  const failed = (submit.isError && getErrorCode(submit.error) !== "CONFLICT")
    || (back.isError && getErrorCode(back.error) !== "CONFLICT")

  useEffect(() => {
    if (step !== undefined && step.kind !== "question") {
      showResult(id)
    }
  }, [id, step])

  const goBack = useCallback(() => {
    if (isBusy) {
      return
    }
    if (step?.kind === "question" && step.canGoBack) {
      submit.reset()
      back.mutate(step.question.id)
    }
    else {
      router.back()
    }
  }, [back, isBusy, step, submit])

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      goBack()
      return true
    })
    return () => subscription.remove()
  }, [goBack])

  const headerLeft = () => (
    <HeaderBackButton
      label={step?.kind === "question" && step.canGoBack ? "Previous question" : "Back"}
      onPress={goBack}
    />
  )

  if (current.isPending && shown === null) {
    return (
      <>
        <Stack.Screen options={{ headerBackVisible: false, headerLeft }} />
        <LoadingState />
      </>
    )
  }

  if (current.isError && shown === null) {
    const notFound = getErrorCode(current.error) === "NOT_FOUND"
    return (
      <>
        <Stack.Screen options={{ headerBackVisible: false, headerLeft }} />
        {notFound
          ? <ErrorState title="Assessment not found" message="It may have been deleted." />
          : <ErrorState onRetry={() => void current.refetch()} />}
      </>
    )
  }

  if (view === undefined || step?.kind !== "question") {
    return <LoadingState />
  }

  if (!isKnownQuestionType(step.question)) {
    return (
      <>
        <Stack.Screen options={{ headerBackVisible: false, headerLeft }} />
        <UpdateAppState />
      </>
    )
  }

  const { question } = step
  const answer = draft?.questionId === question.id ? draft.answer : step.answer
  const { answered, estimatedTotal } = view.progress
  const progress = estimatedTotal > 0 ? ((answered + 1) / estimatedTotal) * 100 : 0

  function handleContinue() {
    if (!isAnswered(answer) || isBusy) {
      return
    }
    back.reset()
    submit.mutate({ id, questionId: question.id, value: answer })
  }

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerBackVisible: false,
          headerLeft,
          headerTitle: () => (
            <Progress
              value={progress}
              aria-label={`Question ${answered + 1}`}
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
        <Animated.View entering={FadeIn.duration(200)} className="gap-8">
          <View className="gap-2">
            <Text
              role="heading"
              className="text-[28px] leading-[34px] font-bold tracking-tight"
            >
              {question.prompt}
            </Text>
            {question.help !== null ? (
              <Text className="text-muted-foreground">{question.help}</Text>
            ) : null}
          </View>
          <QuestionBody
            step={step}
            answer={answer}
            disabled={isBusy}
            onChange={next => setDraft({ questionId: question.id, answer: next })}
          />
        </Animated.View>
      </ScrollView>
      <View
        className="gap-3 border-t border-border bg-background px-5 pt-3"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        {failed ? (
          <Text aria-live="polite" className="text-center text-sm text-destructive">
            Couldn't save. Check your connection and try again.
          </Text>
        ) : null}
        <Button
          size="lg"
          disabled={!isAnswered(answer) || isBusy}
          aria-busy={submit.isPending}
          onPress={handleContinue}
        >
          {submit.isPending
            ? <Spinner aria-label="Saving" />
            : <Text>Continue</Text>}
        </Button>
      </View>
    </View>
  )
}
