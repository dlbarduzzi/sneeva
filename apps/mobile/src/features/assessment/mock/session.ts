import type { MockAnswer } from "@/features/assessment/mock/questions"

type MockAnsweredQuestion = { questionId: string, answer: MockAnswer }

type MockSession = {
  regionId?: string
  answers?: MockAnsweredQuestion[]
}

const sessions = new Map<string, MockSession>()

function saveMockSession(id: string, patch: MockSession): void {
  sessions.set(id, { ...sessions.get(id), ...patch })
}

function getMockSession(id: string): MockSession {
  return sessions.get(id) ?? {}
}

export {
  getMockSession,
  type MockAnsweredQuestion,
  saveMockSession,
}
