import { Stack } from "expo-router"

export default function ProfileLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="profile"
        options={{
          title: "Profile",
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
