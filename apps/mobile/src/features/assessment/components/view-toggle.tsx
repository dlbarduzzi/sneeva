import { cn } from "cn"
import { Pressable, View } from "react-native"

import { Text } from "@/components/ui/text"

type ViewToggleOption<T extends string> = { value: T, label: string }

type ViewToggleProps<T extends string> = {
  options: ViewToggleOption<T>[]
  value: T
  onValueChange: (value: T) => void
  label: string
}

function ViewToggle<T extends string>({
  options,
  value,
  onValueChange,
  label,
}: ViewToggleProps<T>) {
  return (
    <View
      role="radiogroup"
      aria-label={label}
      className="flex-row self-center rounded-xl bg-muted p-1"
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={selected}
            aria-label={option.label}
            onPress={() => onValueChange(option.value)}
            className={cn(
              "min-h-11 min-w-24 items-center justify-center rounded-lg px-4",
              selected ? "bg-card shadow-card" : "active:opacity-60",
            )}
          >
            <Text
              className={cn(
                "text-sm",
                selected ? "font-medium text-foreground" : "text-muted-foreground",
              )}
            >
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export { ViewToggle, type ViewToggleProps }
