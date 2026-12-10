import { View } from "react-native"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-background py-10">
      <Spinner aria-label={label} />
    </View>
  )
}

type ErrorStateProps = {
  title?: string
  message?: string
  onRetry?: () => void
}

function ErrorState({
  title = "Something went wrong",
  message = "Check your connection and try again.",
  onRetry,
}: ErrorStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background px-5 py-10">
      <View className="items-center gap-2">
        <Text role="heading" className="text-center text-xl font-semibold">
          {title}
        </Text>
        <Text className="max-w-80 text-center text-muted-foreground">
          {message}
        </Text>
      </View>
      {onRetry ? (
        <Button variant="outline" onPress={onRetry}>
          <Text>Try again</Text>
        </Button>
      ) : null}
    </View>
  )
}

function UpdateAppState() {
  return (
    <ErrorState
      title="Please update the app"
      message="This needs a newer version of Sneeva. Update the app from the store to continue."
    />
  )
}

export { ErrorState, LoadingState, UpdateAppState }
