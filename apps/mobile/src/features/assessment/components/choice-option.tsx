import type { ComponentProps } from "react"

import { cn } from "cn"
import { IconCheck } from "@tabler/icons-react-native"
import { Pressable, View } from "react-native"

import { Icon } from "@/components/ui/icon"
import { Text } from "@/components/ui/text"

type ChoiceOptionProps = Omit<
  ComponentProps<typeof Pressable>,
  "children" | "style" | "role"
> & {
  label: string
  selected: boolean
  multiple?: boolean
  labelClassName?: string
}

function ChoiceOption({
  label,
  selected,
  multiple = false,
  labelClassName,
  disabled,
  className,
  ...props
}: ChoiceOptionProps) {
  return (
    <Pressable
      role={multiple ? "checkbox" : "radio"}
      aria-checked={selected}
      aria-disabled={disabled ?? false}
      aria-label={label}
      disabled={disabled}
      className={cn(
        "min-h-14 flex-row items-center gap-3 rounded-xl border-[1.5px] px-4 py-3",
        selected
          ? "border-primary bg-accent"
          : "border-border bg-card active:bg-muted",
        className,
      )}
      {...props}
    >
      <Text
        className={cn(
          "flex-1 text-base",
          selected && "text-accent-foreground",
          labelClassName,
        )}
      >
        {label}
      </Text>
      {multiple ? (
        <View
          className={cn(
            "size-6 items-center justify-center rounded-md border-[1.5px]",
            selected ? "border-primary bg-primary" : "border-input bg-card",
          )}
        >
          {selected ? (
            <Icon
              as={IconCheck}
              size={16}
              strokeWidth={2.5}
              className="text-primary-foreground"
            />
          ) : null}
        </View>
      ) : null}
    </Pressable>
  )
}

export { ChoiceOption, type ChoiceOptionProps }
