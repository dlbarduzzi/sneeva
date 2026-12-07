import type { VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import type { StyleProp, ViewStyle } from "react-native"

import { cn } from "cn"
import { cva } from "class-variance-authority"
import { Pressable } from "react-native"

import { TextClassContext } from "@/components/ui/text"

const buttonVariants = cva(
  "shrink-0 flex-row items-center justify-center gap-2 rounded-lg border border-transparent",
  {
    variants: {
      variant: {
        default: "bg-primary active:opacity-80",
        secondary: "bg-secondary active:opacity-80",
        destructive: "bg-destructive active:opacity-80",
        outline: "border-input bg-background active:bg-accent",
        ghost: "active:bg-accent",
        link: "active:opacity-60",
      },
      size: {
        default: "min-h-11 px-4 py-2",
        sm: "min-h-9 gap-1.5 rounded-md px-3 py-1.5",
        lg: "min-h-12 px-6 py-2.5",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

const buttonTextVariants = cva("font-medium", {
  variants: {
    variant: {
      default: "text-primary-foreground",
      secondary: "text-secondary-foreground",
      destructive: "text-destructive-foreground",
      outline: "text-foreground",
      ghost: "text-foreground",
      link: "text-primary",
    },
    size: {
      default: "text-base",
      sm: "text-sm",
      lg: "text-lg",
      icon: "text-base",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
})

// `style` is narrowed to a plain style: NativeWind merges it with className,
// which a function style ((state) => style) would bypass.
type ButtonProps = Omit<ComponentProps<typeof Pressable>, "style">
  & VariantProps<typeof buttonVariants>
  & { style?: StyleProp<ViewStyle> }

// `sm` is 36pt tall; extend its hit area to the 44pt minimum.
const SM_HIT_SLOP = 4

function Button({
  variant,
  size,
  className,
  disabled,
  hitSlop,
  ...props
}: ButtonProps) {
  return (
    <TextClassContext value={buttonTextVariants({ variant, size })}>
      <Pressable
        role="button"
        disabled={disabled}
        hitSlop={hitSlop ?? (size === "sm" ? SM_HIT_SLOP : undefined)}
        className={cn(
          buttonVariants({ variant, size }),
          disabled && "opacity-50",
          className,
        )}
        {...props}
      />
    </TextClassContext>
  )
}

export {
  Button,
  type ButtonProps,
  buttonTextVariants,
  buttonVariants,
}
