import type { ComponentProps } from "react"

import { cn } from "cn"
import { IconCheck } from "@tabler/icons-react-native"
import { Pressable, View } from "react-native"

import { Icon } from "@/components/ui/icon"

type CheckboxProps = Omit<
  ComponentProps<typeof Pressable>,
  "children" | "onPress" | "style"
> & {
  checked: boolean
  onCheckedChange?: (checked: boolean) => void
}

function Checkbox({
  checked,
  onCheckedChange,
  disabled,
  className,
  ...props
}: CheckboxProps) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={checked}
      aria-disabled={disabled ?? false}
      disabled={disabled}
      hitSlop={10}
      onPress={() => onCheckedChange?.(!checked)}
      className={cn(
        "size-6 items-center justify-center",
        disabled && "opacity-50",
        className,
      )}
      {...props}
    >
      <View
        className={cn(
          "size-6 items-center justify-center rounded-md border-[1.5px]",
          checked ? "border-primary bg-primary" : "border-input bg-card",
        )}
      >
        {checked ? (
          <Icon
            as={IconCheck}
            size={16}
            strokeWidth={2.5}
            className="text-primary-foreground"
          />
        ) : null}
      </View>
    </Pressable>
  )
}

export { Checkbox, type CheckboxProps }
