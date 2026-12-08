import type { ComponentProps } from "react"

import { cn } from "cn"
import { Pressable, View } from "react-native"
import { createContext, use } from "react"

type RadioGroupContextValue = {
  value: string | undefined
  onValueChange: (value: string) => void
  disabled: boolean
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

type RadioGroupProps = ComponentProps<typeof View> & {
  value: string | undefined
  onValueChange: (value: string) => void
  disabled?: boolean
}

function RadioGroup({
  value,
  onValueChange,
  disabled = false,
  className,
  ...props
}: RadioGroupProps) {
  return (
    <RadioGroupContext value={{ value, onValueChange, disabled }}>
      <View
        role="radiogroup"
        className={cn("gap-3", className)}
        {...props}
      />
    </RadioGroupContext>
  )
}

type RadioGroupItemProps = Omit<
  ComponentProps<typeof Pressable>,
  "children" | "onPress" | "style"
> & {
  value: string
}

function RadioGroupItem({
  value,
  disabled,
  className,
  ...props
}: RadioGroupItemProps) {
  const group = use(RadioGroupContext)

  if (!group) {
    throw new Error("RadioGroupItem must be used inside RadioGroup")
  }

  const checked = group.value === value
  const isDisabled = group.disabled || (disabled ?? false)

  return (
    <Pressable
      role="radio"
      aria-checked={checked}
      aria-disabled={isDisabled}
      disabled={isDisabled}
      hitSlop={10}
      onPress={() => group.onValueChange(value)}
      className={cn(
        "size-6 items-center justify-center rounded-full border-[1.5px]",
        checked ? "border-primary" : "border-input bg-card",
        isDisabled && "opacity-50",
        className,
      )}
      {...props}
    >
      {checked ? <View className="size-3 rounded-full bg-primary" /> : null}
    </Pressable>
  )
}

export {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupItemProps,
  type RadioGroupProps,
}
