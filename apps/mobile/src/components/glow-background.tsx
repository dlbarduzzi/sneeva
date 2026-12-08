import type { ReactNode } from "react"

import { StyleSheet } from "react-native"
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg"

// Near-black base with soft green light bleeding in from the corners.
// Each glow is a radial gradient fading to transparent, layered over the base.
type Glow = {
  id: string
  cx: string
  cy: string
  rx: string
  ry: string
  color: string
  opacity: number
}

const glows: Glow[] = [
  {
    id: "top",
    cx: "75%",
    cy: "5%",
    rx: "75%",
    ry: "35%",
    color: "#1a4d2a",
    opacity: 0.7,
  },
  {
    id: "bottom-left",
    cx: "0%",
    cy: "100%",
    rx: "80%",
    ry: "30%",
    color: "#2e7a3d",
    opacity: 0.85,
  },
  {
    id: "bottom-right",
    cx: "100%",
    cy: "100%",
    rx: "70%",
    ry: "25%",
    color: "#2a3a38",
    opacity: 0.6,
  },
]

function GlowBackground(): ReactNode {
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        {glows.map(glow => (
          <RadialGradient
            key={glow.id}
            id={glow.id}
            cx={glow.cx}
            cy={glow.cy}
            rx={glow.rx}
            ry={glow.ry}
            fx={glow.cx}
            fy={glow.cy}
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor={glow.color} stopOpacity={glow.opacity} />
            <Stop offset="1" stopColor={glow.color} stopOpacity={0} />
          </RadialGradient>
        ))}
      </Defs>
      <Rect width="100%" height="100%" fill="#030504" />
      {glows.map(glow => (
        <Rect
          key={glow.id}
          width="100%"
          height="100%"
          fill={`url(#${glow.id})`}
        />
      ))}
    </Svg>
  )
}

export { GlowBackground }
