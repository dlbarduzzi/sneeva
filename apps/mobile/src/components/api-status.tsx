import { View } from "react-native"
import { Fragment } from "react"
import { useQuery } from "@tanstack/react-query"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"
import { ListRow, ListSection } from "@/components/ui/list"

import { useAuth } from "@/lib/auth"
import { useTRPC } from "@/lib/trpc"

// Live connectivity check against the API: proves requests, superjson (the Date), and
// shared input validation (the greeting) work end to end, plus database reachability.
function ApiStatus() {
  const trpc = useTRPC()
  const { user } = useAuth()

  const ping = useQuery(trpc.health.ping.queryOptions())
  const database = useQuery(trpc.health.database.queryOptions())

  // Protected procedure: proves the session cookie reaches the API.
  const me = useQuery(trpc.user.me.queryOptions())
  const firstName = user?.name.split(" ")[0] ?? ""

  const hello = useQuery(trpc.greeting.hello.queryOptions({
    name: firstName === "" ? "there" : firstName,
  }))

  const hasError = ping.isError || hello.isError
  const isChecking = ping.isLoading || hello.isLoading

  const status = isChecking ? "Checking…" : hasError ? "Unreachable" : "Online"
  const greeting = hello.data?.message ?? "Unavailable"
  const serverTime = ping.data?.timestamp.toLocaleTimeString() ?? "Unavailable"

  const session = me.isLoading ? "Checking…" : me.isError
    ? "Not authorized"
    : (me.data?.email ?? "Unavailable")

  const databaseStatus = database.isLoading
    ? "Checking…"
    : database.isError ? "Unreachable" : "Online"

  function retry() {
    void ping.refetch()
    void hello.refetch()
    void database.refetch()
    void me.refetch()
  }

  return (
    <View className="gap-2">
      <Text variant="secondary" className="px-4 text-sm">
        API status
      </Text>
      <ListSection>
        <ListRow className="flex-row items-center justify-between gap-4">
          <Text>Server</Text>
          <Text
            variant="secondary"
            className={hasError ? "text-red-600" : ""}
          >
            {status}
          </Text>
        </ListRow>
        {!isChecking && !hasError ? (
          <Fragment>
            <ListRow className="flex-row items-center justify-between gap-4">
              <Text>Server time</Text>
              <Text variant="secondary">{serverTime}</Text>
            </ListRow>
            <ListRow className="flex-row items-center justify-between gap-4">
              <Text>Greeting</Text>
              <Text variant="secondary">{greeting}</Text>
            </ListRow>
            <ListRow className="flex-row items-center justify-between gap-4">
              <Text>Database</Text>
              <Text
                variant="secondary"
                className={database.isError ? "text-red-600" : ""}
              >
                {databaseStatus}
              </Text>
            </ListRow>
            <ListRow className="flex-row items-center justify-between gap-4">
              <Text>Session</Text>
              <Text
                variant="secondary"
                className={me.isError ? "text-red-600" : ""}
              >
                {session}
              </Text>
            </ListRow>
          </Fragment>
        ) : null}
      </ListSection>
      {hasError ? (
        <View className="gap-3">
          <Text
            variant="secondary"
            className="px-4 text-sm"
          >
            Could not reach the API.
            {" "}
            Check that the server is running and EXPO_PUBLIC_API_URL is correct.
          </Text>
          <Button variant="outline" onPress={retry}>
            <Text>Try again</Text>
          </Button>
        </View>
      ) : null}
    </View>
  )
}

export { ApiStatus }
