import type { ComponentType, ReactNode } from "react"

import Svg, { Ellipse, G } from "react-native-svg"

import { cn } from "cn"
import { Image } from "expo-image"
import { useCssElement } from "nativewind"
import { Pressable, StyleSheet, View } from "react-native"

import bodyBack from "@/assets/body/body-chart-back.png"
import bodyFront from "@/assets/body/body-chart-front.png"

type BodyView = "front" | "back"

type Shape = {
  regionId: string
  cx: number
  cy: number
  rx: number
  ry: number
}

const VIEW_BOX = { w: 450, h: 869 }

const art: Record<BodyView, number> = {
  front: bodyFront,
  back: bodyBack,
}

// The front faces the viewer, so the person's left is on the viewer's right.
const shapes: Record<BodyView, Shape[]> = {
  front: [
    { regionId: "neck", cx: 225, cy: 122, rx: 24, ry: 17 },
    { regionId: "shoulder_right", cx: 138, cy: 190, rx: 26, ry: 32 },
    { regionId: "shoulder_left", cx: 312, cy: 190, rx: 26, ry: 32 },
    { regionId: "chest", cx: 225, cy: 205, rx: 62, ry: 42 },
    { regionId: "abdomen", cx: 225, cy: 315, rx: 58, ry: 62 },
    { regionId: "hip_right", cx: 183, cy: 402, rx: 36, ry: 32 },
    { regionId: "hip_left", cx: 267, cy: 402, rx: 36, ry: 32 },
    { regionId: "knee_right", cx: 180, cy: 588, rx: 26, ry: 30 },
    { regionId: "knee_left", cx: 270, cy: 588, rx: 26, ry: 30 },
  ],
  back: [
    { regionId: "neck", cx: 225, cy: 122, rx: 24, ry: 17 },
    { regionId: "shoulder_left", cx: 138, cy: 190, rx: 26, ry: 32 },
    { regionId: "shoulder_right", cx: 312, cy: 190, rx: 26, ry: 32 },
    { regionId: "upper_back", cx: 225, cy: 212, rx: 64, ry: 58 },
    { regionId: "lower_back", cx: 225, cy: 318, rx: 62, ry: 42 },
    { regionId: "hip_left", cx: 188, cy: 405, rx: 38, ry: 40 },
    { regionId: "hip_right", cx: 262, cy: 405, rx: 38, ry: 40 },
    { regionId: "knee_left", cx: 180, cy: 588, rx: 26, ry: 30 },
    { regionId: "knee_right", cx: 270, cy: 588, rx: 26, ry: 30 },
  ],
}

type LayerProps = { children?: ReactNode }

const PlainG = G as ComponentType<LayerProps & { color?: string }>

const colorMapping = {
  className: {
    target: false,
    nativeStyleMapping: { color: "color" },
  },
} as const

function Layer({ className, ...props }: LayerProps & { className: string }) {
  return useCssElement(PlainG, { ...props, className }, colorMapping)
}

type Region = { id: string, label: string, available: boolean }

type BodyFigureProps = {
  view: BodyView
  regions: Region[]
  selectedId: string | undefined
  onSelect: (regionId: string) => void
  className?: string
}

function pct(value: number, total: number): `${number}%` {
  return `${(value / total) * 100}%`
}

function BodyFigure({
  view,
  regions,
  selectedId,
  onSelect,
  className,
}: BodyFigureProps) {
  const byId = new Map(regions.map(r => [r.id, r]))
  const viewShapes = shapes[view].filter(s => byId.has(s.regionId))

  return (
    <View
      className={cn("self-center", className)}
      style={{ aspectRatio: VIEW_BOX.w / VIEW_BOX.h }}
    >
      <Image
        source={art[view]}
        contentFit="contain"
        transition={150}
        aria-hidden
        style={StyleSheet.absoluteFill}
      />
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${VIEW_BOX.w} ${VIEW_BOX.h}`}
        aria-hidden
      >
        {viewShapes.map(({ regionId, cx, cy, rx, ry }) => {
          const isAvailable = byId.get(regionId)?.available === true
          const isSelected = regionId === selectedId
          if (!isSelected && !isAvailable) {
            return null
          }
          const isActive = isSelected && isAvailable
          return (
            <Layer
              key={regionId}
              className={isAvailable ? "text-primary" : "text-muted-foreground"}
            >
              <Ellipse
                cx={cx}
                cy={cy}
                rx={rx}
                ry={ry}
                fill="currentColor"
                fillOpacity={isActive ? 0.3 : 0.08}
                stroke="currentColor"
                strokeWidth={isActive ? 3 : 2}
                strokeDasharray={isActive ? [] : [7, 5]}
                strokeOpacity={isActive ? 1 : 0.6}
              />
            </Layer>
          )
        })}
      </Svg>
      {viewShapes.map(({ regionId, cx, cy, rx, ry }) => {
        const region = byId.get(regionId)
        if (!region) {
          return null
        }
        return (
          <Pressable
            key={regionId}
            role="radio"
            aria-checked={regionId === selectedId}
            aria-label={region.available ? region.label : `${region.label}, coming soon`}
            onPress={() => onSelect(regionId)}
            className="absolute"
            style={{
              left: pct(cx - rx, VIEW_BOX.w),
              top: pct(cy - ry, VIEW_BOX.h),
              width: pct(rx * 2, VIEW_BOX.w),
              height: pct(ry * 2, VIEW_BOX.h),
            }}
          />
        )
      })}
    </View>
  )
}

export {
  BodyFigure,
  type BodyFigureProps,
  type BodyView,
}
