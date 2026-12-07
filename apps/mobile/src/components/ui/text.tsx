import type { ComponentProps } from "react"

import { cn } from "cn"
import { createContext, use } from "react"
import { Text as NativeText } from "react-native"

const TextClassContext = createContext<string | undefined>(undefined)

function Text({ className, ...props }: ComponentProps<typeof NativeText>) {
  const contextClassName = use(TextClassContext)
  return (
    <NativeText
      className={cn(
        "font-sans text-base text-foreground",
        contextClassName,
        className,
      )}
      {...props}
    />
  )
}

export { Text, TextClassContext }
