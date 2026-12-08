import type { ComponentProps, ComponentType } from "react"
import type { ColorValue } from "react-native"

import { useCssElement } from "nativewind"
import { Switch as NativeSwitch } from "react-native"

type SwitchProps = Omit<
  ComponentProps<typeof NativeSwitch>,
  "trackColor" | "thumbColor" | "ios_backgroundColor"
>

type ColorProps = {
  thumbColor?: ColorValue
  onTrackColor?: ColorValue
  offTrackColor?: ColorValue
}

// Builds the native color props from flat values. Mapping classes onto
// `trackColor.true` and `trackColor.false` directly makes one replace the other,
// which dropped the "on" color.
function ColorSwitch({
  onTrackColor,
  offTrackColor,
  ...props
}: SwitchProps & ColorProps) {
  return (
    <NativeSwitch
      trackColor={{ true: onTrackColor, false: offTrackColor }}
      ios_backgroundColor={offTrackColor}
      {...props}
    />
  )
}

// A narrow type keeps the mapping's type checking cheap (the full Switch props make
// the type checker give up).
const ColorMappedSwitch = ColorSwitch as ComponentType<ColorProps>

// The native Switch takes colors as props, not styles. Only `className` is mapped
// (custom class props such as `onTrackClassName` were not applied), so three style
// properties carry the three token colors:
//   text-*   -> "on" track    bg-* -> "off" track    border-* -> thumb
const mapping = {
  className: {
    target: false,
    nativeStyleMapping: {
      color: "onTrackColor",
      borderColor: "thumbColor",
      backgroundColor: "offTrackColor",
    },
  },
} as const

function Switch(props: SwitchProps) {
  return useCssElement(
    ColorMappedSwitch,
    { ...props, className: "text-primary bg-muted border-primary-foreground" },
    mapping,
  )
}

export { Switch, type SwitchProps }
