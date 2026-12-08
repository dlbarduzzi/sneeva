import type { VariantProps } from "class-variance-authority"
import type { ComponentProps, ReactNode } from "react"

import { cn } from "cn"
import { cva } from "class-variance-authority"
import { Pressable } from "react-native"

import { TextClassContext } from "@/components/ui/text"

const buttonVariants = cva(
  "shrink-0 flex-row items-center justify-center gap-2 rounded-xl border border-transparent",
  {
    variants: {
      variant: {
        default: "bg-primary active:opacity-85",
        secondary: "bg-secondary active:opacity-75",
        destructive: "bg-destructive active:opacity-85",
        outline: "border-primary bg-card active:bg-accent",
        ghost: "active:bg-accent",
        link: "active:opacity-60",
      },
      size: {
        default: "min-h-12 px-5",
        sm: "min-h-10 gap-1.5 rounded-lg px-3.5",
        lg: "min-h-14 px-6",
        icon: "size-12",
      },
      disabled: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        variant: ["default", "secondary", "destructive", "outline"],
        disabled: true,
        className: "border-transparent bg-muted",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      disabled: false,
    },
  },
)

const buttonTextVariants = cva("font-medium", {
  variants: {
    variant: {
      default: "text-primary-foreground",
      secondary: "text-secondary-foreground",
      destructive: "text-destructive-foreground",
      outline: "text-primary",
      ghost: "text-foreground",
      link: "text-primary underline",
    },
    size: {
      default: "text-base",
      sm: "text-sm",
      lg: "text-lg",
      icon: "text-base",
    },
    disabled: {
      true: "text-muted-foreground",
      false: "",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
    disabled: false,
  },
})

type ButtonProps = Omit<ComponentProps<typeof Pressable>, "children" | "style" | "disabled">
  & Omit<VariantProps<typeof buttonVariants>, "disabled">
  & {
    disabled?: boolean
    children?: ReactNode
  }

function Button({
  size,
  variant,
  disabled = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <TextClassContext value={buttonTextVariants({ size, variant, disabled })}>
      <Pressable
        role="button"
        disabled={disabled}
        aria-disabled={disabled}
        className={cn(buttonVariants({ size, variant, disabled }), className)}
        {...props}
      >
        {children}
      </Pressable>
    </TextClassContext>
  )
}

export { Button, buttonTextVariants, buttonVariants }
