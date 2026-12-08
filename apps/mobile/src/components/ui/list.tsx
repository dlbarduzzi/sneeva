import type { ComponentProps } from "react"

import { cn } from "cn"
import { StyleSheet, View } from "react-native"

type ListSectionProps = ComponentProps<typeof View>

function ListSection({ className, children, ...props }: ListSectionProps) {
  return (
    <View
      className={cn("overflow-hidden rounded-2xl bg-card shadow-card", className)}
      {...props}
    >
      <View
        className="ml-4 bg-border"
        style={{ rowGap: StyleSheet.hairlineWidth }}
      >
        {children}
      </View>
    </View>
  )
}

type ListRowProps = ComponentProps<typeof View>

function ListRow({ className, ...props }: ListRowProps) {
  return (
    <View
      accessible
      className={cn(
        "-ml-4 min-h-11 justify-center bg-card px-4 py-3",
        className,
      )}
      {...props}
    />
  )
}

export { ListRow, ListSection }
