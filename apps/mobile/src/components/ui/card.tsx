import type { VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"

import { cn } from "cn"
import { cva } from "class-variance-authority"
import { View } from "react-native"

import { Text } from "@/components/ui/text"

const cardVariants = cva("gap-4 overflow-hidden rounded-2xl p-5", {
  variants: {
    variant: {
      default: "bg-card shadow-card",
      tinted: "bg-accent",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

type CardProps = ComponentProps<typeof View> & VariantProps<typeof cardVariants>

function Card({ variant, className, ...props }: CardProps) {
  return (
    <View
      className={cn(cardVariants({ variant }), className)}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: ComponentProps<typeof View>) {
  return <View className={cn("gap-1", className)} {...props} />
}

function CardTitle({ className, ...props }: ComponentProps<typeof Text>) {
  return (
    <Text
      role="heading"
      className={cn("text-lg font-semibold text-card-foreground", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: ComponentProps<typeof Text>) {
  return (
    <Text
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: ComponentProps<typeof View>) {
  return (
    <View
      className={cn("gap-3", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: ComponentProps<typeof View>) {
  return (
    <View
      className={cn("flex-row items-center gap-3", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardVariants,
}
