import type { ComponentProps } from "react"

import { cn } from "cn"
import { Slot } from "@rn-primitives/slot"
import { createContext, use } from "react"
import { Text as PrimitiveText } from "react-native"

const TextClassContext = createContext<string | undefined>(undefined)

type TextProps = ComponentProps<typeof PrimitiveText> & {
  asChild?: boolean
}

function Text({ asChild, className, ...props }: TextProps) {
  const textClass = use(TextClassContext)
  const Component = asChild ? Slot : PrimitiveText
  return (
    <Component
      className={cn("font-sans text-base text-foreground", textClass, className)}
      {...props}
    />
  )
}

export { Text, TextClassContext }
