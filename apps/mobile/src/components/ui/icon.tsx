import type { Icon as TablerIcon, IconProps as TablerIconProps } from "@tabler/icons-react-native"

import { cn } from "cn"
import { use } from "react"
import { useCssElement } from "nativewind"

import { TextClassContext } from "@/components/ui/text"

// Maps the `color` from `className` (e.g. `text-primary`) onto the SVG's color prop.
const mapping = {
  className: {
    target: false,
    nativeStyleMapping: { color: "color" },
  },
} as const

type IconProps = Omit<TablerIconProps, "color"> & {
  as: TablerIcon
  className?: string
}

// Tabler icon colored by tokens. Inside a Button it inherits the button's text color.
function Icon({
  as,
  className,
  size = 20,
  strokeWidth = 1.75,
  ...props
}: IconProps) {
  const textClass = use(TextClassContext)
  return useCssElement(
    as,
    {
      "size": size,
      "strokeWidth": strokeWidth,
      "aria-hidden": true,
      ...props,
      "className": cn("text-foreground", textClass, className),
    },
    mapping,
  )
}

export { Icon, type IconProps }
