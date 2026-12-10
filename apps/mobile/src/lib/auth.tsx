import type { ReactNode } from "react"

import { useQueryClient } from "@tanstack/react-query"
import { createContext, use, useMemo } from "react"

import { authClient } from "@/lib/auth-client"

type User = {
  id: string
  name: string
  email: string
  image: string | null
}

type AuthContextValue = {
  user: User | null
  // True until the stored session has been read (and refreshed) on launch.
  isPending: boolean
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  deleteAccount: () => Promise<DeleteAccountResult>
}

type DeleteAccountResult = "deleted" | "needs_sign_in"

const AuthContext = createContext<AuthContextValue | null>(null)

function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { data, isPending } = authClient.useSession()

  const sessionUser = data?.user

  const user = useMemo<User | null>(() => sessionUser ? {
    id: sessionUser.id,
    name: sessionUser.name,
    email: sessionUser.email,
    image: sessionUser.image ?? null,
  } : null, [sessionUser])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isPending,
    signIn: async () => {
      // Opens Google in an in-app browser; the server redirects back to sneeva:// when done.
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      })
      if (error) {
        throw new Error(error.message ?? "Sign in failed")
      }
    },
    signOut: async () => {
      await authClient.signOut()
      // Drop cached data from the previous user.
      queryClient.clear()
    },
    deleteAccount: async () => {
      const { error } = await authClient.deleteUser()
      if (error) {
        // better-auth only deletes from a session signed in within the last day.
        if (error.code === "SESSION_EXPIRED") {
          return "needs_sign_in"
        }
        throw new Error(error.message ?? "Delete account failed")
      }
      queryClient.clear()
      return "deleted"
    },
  }), [user, isPending, queryClient])

  return <AuthContext value={value}>{children}</AuthContext>
}

function useAuth() {
  const context = use(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}

export { AuthProvider, type DeleteAccountResult, useAuth }
