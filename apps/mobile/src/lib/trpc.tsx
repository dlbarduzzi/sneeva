import type { ReactNode } from "react"
import type { AppRouter } from "@sneeva/api/router"

import superjson from "superjson"
import Constants from "expo-constants"

import { useState } from "react"

import { createTRPCContext } from "@trpc/tanstack-react-query"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createTRPCClient, httpBatchLink, routerType } from "@trpc/client"

import { env } from "@/lib/env"

const { TRPCProvider, useTRPC } = createTRPCContext({ router: routerType<AppRouter>() })

// Sent with every request so the server can tell which app build is calling (and reject old ones later).
const APP_VERSION = Constants.expoConfig?.version ?? "unknown"

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
      },
    },
  })
}

function makeTRPCClient() {
  return createTRPCClient({
    router: routerType<AppRouter>(),
    links: [
      httpBatchLink({
        url: `${env.EXPO_PUBLIC_API_URL}/api/trpc`,
        transformer: superjson,
        headers: {
          "x-app-version": APP_VERSION,
        },
      }),
    ],
  })
}

function ApiProvider({ children }: { children: ReactNode }) {
  // useState keeps one client per app instance, even if the provider re-renders.
  const [trpcClient] = useState(makeTRPCClient)
  const [queryClient] = useState(makeQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {children}
      </TRPCProvider>
    </QueryClientProvider>
  )
}

export { ApiProvider, useTRPC }
