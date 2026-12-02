import type { ReactNode } from "react"

import { createContext, use, useMemo, useState } from "react"

type User = {
  id: string
  firstName: string
  lastName: string
  email: string
}

type AuthContextValue = {
  user: User | null
  signIn: () => void
  signOut: () => void
}

const MOCK_USER: User = {
  id: "mock-user-1",
  firstName: "Alex",
  lastName: "Morgan",
  email: "alex.morgan@example.com",
}

const AuthContext = createContext<AuthContextValue | null>(null)

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  const value = useMemo<AuthContextValue>(() => ({
    user,
    signIn: () => setUser(MOCK_USER),
    signOut: () => setUser(null),
  }), [user])

  return <AuthContext value={value}>{children}</AuthContext>
}

function useAuth() {
  const context = use(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}

export { AuthProvider, useAuth }
