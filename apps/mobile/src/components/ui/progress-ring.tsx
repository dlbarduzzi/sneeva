import type { ComponentProps, ReactNode } from "react"

import Svg, { Circle } from "react-native-svg"

import { cn } from "cn"
import { View } from "react-native"
import { useCssElement } from "nativewind"

const strokeMapping = {
  className: {
    target: false,
    nativeStyleMapping: { color: "stroke" },
  },
} as const

type RingCircleProps = ComponentProps<typeof Circle> & { className: string }

function RingCircle(props: RingCircleProps) {
  return useCssElement(Circle, props, strokeMapping)
}

type ProgressRingProps = Omit<ComponentProps<typeof View>, "children"> & {
  value: number // 0 to 100.
  size?: number // Diameter in points.
  strokeWidth?: number
  children?: ReactNode // Centered content: a percentage label, an icon, or nothing.
}

function ProgressRing({
  value,
  size = 96,
  strokeWidth = 10,
  className,
  children,
  ...props
}: ProgressRingProps) {
  const center = size / 2
  const radius = (size - strokeWidth) / 2
  const clamped = Math.min(100, Math.max(0, value))
  const circumference = 2 * Math.PI * radius
  return (
    <View
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={cn("items-center justify-center", className)}
      style={{ width: size, height: size }}
      {...props}
    >
      <Svg width={size} height={size} className="absolute">
        <RingCircle
          cx={center}
          cy={center}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          className="text-muted"
        />
        <RingCircle
          cx={center}
          cy={center}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - clamped / 100)}
          // Start at 12 o'clock instead of 3 o'clock.
          transform={`rotate(-90 ${center} ${center})`}
          className="text-primary"
        />
      </Svg>
      {children}
    </View>
  )
}

export { ProgressRing, type ProgressRingProps }
