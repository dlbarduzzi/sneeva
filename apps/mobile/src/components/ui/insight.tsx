import type { Icon as TablerIcon } from "@tabler/icons-react-native"
import type { ComponentProps } from "react"

import { cn } from "cn"
import { View } from "react-native"
import { IconSparkles } from "@tabler/icons-react-native"

import { Text } from "@/components/ui/text"
import { IconTile } from "@/components/ui/icon-tile"

type InsightProps = ComponentProps<typeof View> & {
  icon?: TablerIcon
}

// A highlighted tip or personalized observation on a tinted surface.
function Insight({
  icon = IconSparkles,
  className,
  children,
  ...props
}: InsightProps) {
  return (
    <View
      className={cn("relative flex-row gap-4 overflow-hidden rounded-2xl bg-accent p-4", className)}
      {...props}
    >
      <IconTile icon={icon} className="bg-card" />
      <View className="flex-1 gap-1">{children}</View>
    </View>
  )
}

function InsightTitle({ className, ...props }: ComponentProps<typeof Text>) {
  return (
    <Text
      className={cn("text-base font-semibold text-accent-foreground", className)}
      {...props}
    />
  )
}

function InsightDescription({ className, ...props }: ComponentProps<typeof Text>) {
  return (
    <Text
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Insight,
  InsightDescription,
  type InsightProps,
  InsightTitle,
}
