import type { ComponentProps } from "react"
import type { Icon as TablerIcon } from "@tabler/icons-react-native"

import { cn } from "cn"
import { useState } from "react"
import { TextInput, View } from "react-native"

import { Icon } from "@/components/ui/icon"

type InputProps = ComponentProps<typeof TextInput> & {
  icon?: TablerIcon
  containerClassName?: string
}

function Input({
  icon,
  className,
  containerClassName,
  editable = true,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const [focused, setFocused] = useState(false)
  return (
    <View
      className={cn(
        "h-12 flex-row items-center gap-2.5 rounded-xl",
        "border-[1.5px] border-input bg-card px-4",
        focused && "border-ring",
        !editable && "bg-muted",
        containerClassName,
      )}
    >
      {icon ? <Icon as={icon} className="text-muted-foreground" /> : null}
      <TextInput
        editable={editable}
        textAlignVertical="center"
        className={cn(
          // text-[16px] sets size only: the line height from text-base pushes iOS input text down.
          "flex-1 self-stretch py-0 font-sans text-[16px] text-foreground",
          "placeholder:text-muted-foreground caret-primary selection:text-primary",
          !editable && "text-muted-foreground",
          className,
        )}
        onFocus={(event) => {
          setFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event) => {
          setFocused(false)
          onBlur?.(event)
        }}
        {...props}
      />
    </View>
  )
}

export { Input, type InputProps }
