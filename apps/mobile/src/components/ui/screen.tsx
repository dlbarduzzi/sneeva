import type { ComponentProps } from "react"

import { cn } from "cn"
import { ScrollView } from "react-native"

import { Text } from "@/components/ui/text"

type ScreenProps = ComponentProps<typeof ScrollView> & {
  title: string
}

function Screen({
  title,
  children,
  className,
  contentContainerClassName,
  ...props
}: ScreenProps) {
  return (
    <ScrollView
      className={cn("flex-1 bg-neutral-100", className)}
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
  )
}

export { Screen }
