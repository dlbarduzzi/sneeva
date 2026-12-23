import { Stack } from "expo-router"

export default function AssessmentLayout() {
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        scrollEdgeEffects: {
          top: "soft",
          bottom: "automatic",
          left: "automatic",
          right: "automatic",
        },
      }}
    >
      <Stack.Screen
        name="new"
        options={{ title: "" }}
      />
      <Stack.Screen
        name="[id]/index"
        options={{
          title: "Assessment",
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="[id]/result"
        options={{ title: "" }}
      />
      <Stack.Screen
        name="[id]/module/[slug]"
        options={{ title: "" }}
      />
    </Stack>
  )
}
