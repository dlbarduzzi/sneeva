import type { ViewStyle } from "react-native"
import type { ComponentType, ReactNode } from "react"

import { cn } from "cn"
import { Host, Slider } from "@expo/ui"
import { useCssElement } from "nativewind"
import { Platform, View } from "react-native"

import {
  accessibilityLabel,
  accessibilityValue,
} from "@expo/ui/swift-ui/modifiers"

import { Text } from "@/components/ui/text"
import { describePain } from "@sneeva/validators/assessment"

const MIN = 0
const MAX = 10
const MIDPOINT = 5

type TintedHostProps = {
  seedColor?: string
  matchContents?: {
    vertical?: boolean
  }
  style?: ViewStyle
  children?: ReactNode
}

const PlainHost = Host as ComponentType<TintedHostProps>

// The slider tint comes from Host's seedColor, mapped from a text color token.
const hostMapping = {
  className: {
    target: "style",
    nativeStyleMapping: { color: "seedColor" },
  },
} as const

function TintedHost({
  className,
  children,
}: { className: string, children: ReactNode }) {
  return useCssElement(
    PlainHost,
    { matchContents: { vertical: true }, className, children },
    hostMapping,
  )
}

type PainScaleProps = {
  value: number | undefined
  onValueChange: (value: number) => void
  disabled?: boolean
}

function PainScale({ value, onValueChange, disabled = false }: PainScaleProps) {
  return (
    <View className="gap-8">
      <View className="items-center gap-1">
        <Text
          aria-live="polite"
          className={cn(
            "text-[64px] leading-[72px] font-bold tabular-nums",
            value !== undefined ? "text-primary" : "text-border",
          )}
        >
          {value ?? "-"}
        </Text>
        <Text className="text-muted-foreground">
          {value !== undefined
            ? describePain(value)
            : "Move the slider to rate your pain"
          }
        </Text>
      </View>
      <View className="gap-2">
        <TintedHost className="w-full text-primary">
          <Slider
            value={value ?? MIDPOINT}
            min={MIN}
            max={MAX}
            step={1}
            disabled={disabled}
            modifiers={Platform.OS === "ios" ? [
              accessibilityLabel("Pain rating, 0 to 10"),
              accessibilityValue(value !== undefined
                ? `${value}, ${describePain(value)}`
                : "Not rated",
              ),
            ] : []}
            onValueChange={v => onValueChange(Math.round(v))}
          />
        </TintedHost>
        <View className="flex-row justify-between">
          <View>
            <Text className="font-medium">0</Text>
            <Text className="text-sm text-muted-foreground">No pain</Text>
          </View>
          <View className="items-end">
            <Text className="font-medium">10</Text>
            <Text className="text-sm text-muted-foreground">Worst pain</Text>
          </View>
        </View>
      </View>
    </View>
  )
}

export { PainScale, type PainScaleProps }
