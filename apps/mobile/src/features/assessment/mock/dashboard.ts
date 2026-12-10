import type { MockRedFlag } from "@/features/assessment/mock/questions"

import { useSyncExternalStore } from "react"

import { saveMockSession } from "@/features/assessment/mock/session"

type MockAssessmentStatus = "in_progress" | "completed" | "red_flagged"

type MockAssessmentSummary = {
  id: string
  regionId: string
  status: MockAssessmentStatus
  startedAt: string
  finishedAt?: string
  answeredCount?: number
  redFlagId?: MockRedFlag["id"]
}

type MockDashboardScenario = "sample" | "empty"

type MockDashboard = {
  inProgress?: MockAssessmentSummary
  past: MockAssessmentSummary[]
}

const sampleInProgress: MockAssessmentSummary = {
  id: "demo",
  regionId: "lower_back",
  status: "in_progress",
  startedAt: "2026-12-08T19:42:00Z",
  answeredCount: 2,
}

const samplePast: MockAssessmentSummary[] = [
  {
    id: "past-completed",
    regionId: "lower_back",
    status: "completed",
    startedAt: "2026-11-30T08:15:00Z",
    finishedAt: "2026-11-30T08:19:00Z",
  },
  {
    id: "past-flagged",
    regionId: "lower_back",
    status: "red_flagged",
    startedAt: "2026-11-12T21:03:00Z",
    finishedAt: "2026-11-12T21:04:00Z",
    redFlagId: "systemic",
  },
]

saveMockSession("past-completed", {
  regionId: "lower_back",
  answers: [
    { questionId: "duration", answer: "1_3m" },
    { questionId: "screening", answer: ["none"] },
    { questionId: "aggravators", answer: ["sitting", "lifting"] },
    { questionId: "intensity", answer: 4 },
    { questionId: "previous_episode", answer: true },
  ],
})

let scenario: MockDashboardScenario = "sample"
const listeners = new Set<() => void>()

function setMockDashboardScenario(next: MockDashboardScenario): void {
  scenario = next
  listeners.forEach(listener => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function useMockDashboardScenario(): MockDashboardScenario {
  return useSyncExternalStore(subscribe, () => scenario)
}

function getMockDashboard(scenario: MockDashboardScenario): MockDashboard {
  if (scenario === "empty") {
    return { past: [] }
  }
  return { inProgress: sampleInProgress, past: samplePast }
}

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })
}

export {
  formatShortDate,
  getMockDashboard,
  type MockAssessmentSummary,
  type MockDashboardScenario,
  setMockDashboardScenario,
  useMockDashboardScenario,
}
