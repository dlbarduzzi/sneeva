import { Stack } from "expo-router"

export default function HomeLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Home",
          headerShown: false,
          scrollEdgeEffects: {
            top: "hidden",
            bottom: "hidden",
            left: "automatic",
            right: "automatic",
          },
        }}
      />
      <Stack.Screen
        name="design-system"
        options={{ title: "Design System" }}
      />
    </Stack>
  )
}
