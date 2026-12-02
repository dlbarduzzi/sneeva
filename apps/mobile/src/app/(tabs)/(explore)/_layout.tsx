import { Stack } from "expo-router"

export default function ExploreLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="explore"
        options={{
          title: "Explore",
          headerShown: false,
          scrollEdgeEffects: {
            top: "hidden",
            bottom: "hidden",
            left: "automatic",
            right: "automatic",
          },
        }}
      />
    </Stack>
  )
}
