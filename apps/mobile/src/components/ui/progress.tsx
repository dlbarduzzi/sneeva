import type { ComponentProps } from "react"

import { cn } from "cn"
import { View } from "react-native"

type ProgressProps = Omit<ComponentProps<typeof View>, "children"> & {
  value: number // 0 to 100.
  indicatorClassName?: string
}

function Progress({
  value,
  className,
  indicatorClassName,
  ...props
}: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <View
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}
      {...props}
    >
      <View
        className={cn("h-full rounded-full bg-primary", indicatorClassName)}
        style={{ width: `${clamped}%` }}
      />
    </View>
  )
}

export { Progress, type ProgressProps }
