import type { ComponentType } from "react"
import type { ActivityIndicatorProps } from "react-native"

import { cn } from "cn"
import { use } from "react"
import { useCssElement } from "nativewind"
import { ActivityIndicator } from "react-native"

import { TextClassContext } from "@/components/ui/text"

const Indicator = ActivityIndicator as ComponentType<ActivityIndicatorProps>

const mapping = {
  className: {
    target: false,
    nativeStyleMapping: { color: "color" },
  },
} as const

type SpinnerProps = Omit<ActivityIndicatorProps, "color"> & {
  className?: string
}

function Spinner({ className, ...props }: SpinnerProps) {
  const textClass = use(TextClassContext)
  return useCssElement(
    Indicator,
    {
      ...props,
      className: cn("text-foreground", textClass, className),
    },
    mapping,
  )
}

export { Spinner, type SpinnerProps }
