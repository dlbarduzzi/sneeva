import type { ComponentProps } from "react"

import { cn } from "cn"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Text } from "@/components/ui/text"

type ScreenProps = ComponentProps<typeof ScrollView> & {
  title: string
}

function Screen({
  title,
  children,
  contentContainerClassName,
  ...props
}: ScreenProps) {
  const insets = useSafeAreaInsets()
  return (
    <View
      className="flex-1 bg-neutral-100"
      style={{ paddingTop: insets.top }}
    >
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName={cn(
          "gap-6 px-4 pt-2 pb-4",
          contentContainerClassName,
        )}
        {...props}
      >
        <Text
          role="heading"
          className="text-[34px] leading-[41px] font-bold"
        >
          {title}
        </Text>
        {children}
      </ScrollView>
    </View>
  )
}

export { Screen }
