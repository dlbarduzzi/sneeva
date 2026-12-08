import type { VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import type { Icon as TablerIcon } from "@tabler/icons-react-native"

import { cn } from "cn"
import { cva } from "class-variance-authority"
import { View } from "react-native"

import { Icon } from "@/components/ui/icon"

const iconTileVariants = cva("items-center justify-center rounded-xl bg-accent", {
  variants: {
    size: {
      sm: "size-10",
      default: "size-12",
      lg: "size-14 rounded-2xl",
    },
  },
  defaultVariants: {
    size: "default",
  },
})

const iconSizes = { sm: 20, default: 24, lg: 28 } as const

type IconTileProps = ComponentProps<typeof View>
  & VariantProps<typeof iconTileVariants>
  & {
    icon: TablerIcon
    iconClassName?: string
  }

// An icon on a soft tinted square. Use for category or feature marks, not on every row.
function IconTile({
  icon,
  size,
  className,
  iconClassName,
  ...props
}: IconTileProps) {
  return (
    <View
      aria-hidden
      className={cn(iconTileVariants({ size }), className)}
      {...props}
    >
      <Icon
        as={icon}
        size={iconSizes[size ?? "default"]}
        className={cn("text-accent-foreground", iconClassName)}
      />
    </View>
  )
}

export { IconTile, type IconTileProps, iconTileVariants }
