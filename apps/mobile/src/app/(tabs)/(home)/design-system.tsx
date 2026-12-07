import type { ReactNode } from "react"
import type { ButtonProps } from "@/components/ui/button"

import { cn } from "cn"
import { ScrollView, View } from "react-native"

import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"

// Full class strings (not built from the token name) so Tailwind can find them.
const colorPairs = [
  {
    name: "background",
    className: "border border-border bg-background",
    textClassName: "text-foreground",
  },
  {
    name: "card",
    className: "border border-border bg-card",
    textClassName: "text-card-foreground",
  },
  {
    name: "primary",
    className: "bg-primary",
    textClassName: "text-primary-foreground",
  },
  {
    name: "secondary",
    className: "bg-secondary",
    textClassName: "text-secondary-foreground",
  },
  {
    name: "muted",
    className: "bg-muted",
    textClassName: "text-muted-foreground",
  },
  {
    name: "accent",
    className: "bg-accent",
    textClassName: "text-accent-foreground",
  },
  {
    name: "destructive",
    className: "bg-destructive",
    textClassName: "text-destructive-foreground",
  },
] as const

const colorSingles = [
  { name: "border", className: "bg-border" },
  { name: "input", className: "bg-input" },
  { name: "ring", className: "bg-ring" },
] as const

const radii = [
  { name: "sm", className: "rounded-sm" },
  { name: "md", className: "rounded-md" },
  { name: "lg", className: "rounded-lg" },
  { name: "xl", className: "rounded-xl" },
] as const

const variants = [
  "default",
  "secondary",
  "destructive",
  "outline",
  "ghost",
  "link",
] as const satisfies readonly NonNullable<ButtonProps["variant"]>[]

const sizes = [
  "sm",
  "default",
  "lg",
] as const satisfies readonly NonNullable<ButtonProps["size"]>[]

function Section({ title, children }: { title: string, children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text role="heading" className="text-lg font-semibold">
        {title}
      </Text>
      {children}
    </View>
  )
}

function Caption({ label }: { label: string }) {
  return (
    <Text className="font-mono text-xs text-muted-foreground">
      {label}
    </Text>
  )
}

export default function DesignSystemScreen() {
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="gap-8 px-4 pt-4 pb-8"
    >
      <Section title="Colors">
        <View className="gap-2">
          {colorPairs.map(color => (
            <View
              key={color.name}
              className={cn("min-h-11 justify-center rounded-lg px-4 py-3", color.className)}
            >
              <Text className={`font-medium ${color.textClassName}`}>
                {color.name}
              </Text>
            </View>
          ))}
        </View>
        <View className="flex-row gap-3">
          {colorSingles.map(color => (
            <View key={color.name} className="flex-1 gap-1">
              <View className={`h-11 rounded-lg ${color.className}`} />
              <Caption label={color.name} />
            </View>
          ))}
        </View>
      </Section>

      <Section title="Radius">
        <View className="flex-row gap-3">
          {radii.map(radius => (
            <View key={radius.name} className="flex-1 gap-1">
              <View className={`h-16 bg-primary ${radius.className}`} />
              <Caption label={radius.name} />
            </View>
          ))}
        </View>
      </Section>

      <Section title="Text">
        <View className="gap-2 rounded-lg bg-card p-4">
          <Text>Default: foreground, base size</Text>
          <Text className="text-2xl font-semibold">Welcome</Text>
          <Text className="text-lg font-medium">Get started</Text>
          <Text className="text-sm text-muted-foreground">
            Additional information
          </Text>
          <Text className="text-destructive">Something went wrong</Text>
        </View>
      </Section>

      <Section title="Button variants">
        <View className="gap-3">
          {variants.map(variant => (
            <View key={variant} className="gap-1">
              <Button variant={variant}>
                <Text>Continue</Text>
              </Button>
              <Caption label={variant} />
            </View>
          ))}
        </View>
      </Section>

      <Section title="Button sizes">
        <View className="flex-row flex-wrap items-end gap-3">
          {sizes.map(size => (
            <View key={size} className="items-start gap-1">
              <Button size={size}>
                <Text>Button</Text>
              </Button>
              <Caption label={size} />
            </View>
          ))}
          <View className="items-start gap-1">
            <Button size="icon" variant="outline" accessibilityLabel="Add">
              <Text className="text-xl">+</Text>
            </Button>
            <Caption label="icon" />
          </View>
        </View>
      </Section>

      <Section title="Button states">
        <View className="gap-3">
          <Button disabled>
            <Text>Disabled</Text>
          </Button>
          <Button variant="outline" disabled>
            <Text>Disabled outline</Text>
          </Button>
          <Caption label="Press any button above to see its pressed state." />
        </View>
      </Section>

      <Section title="Composition and overrides">
        <View className="gap-3">
          <Button variant="secondary">
            <Text className="text-lg">+</Text>
            <Text>Text with a leading glyph</Text>
          </Button>
          <Button className="rounded-full">
            <Text>className=&quot;rounded-full&quot;</Text>
          </Button>
          <Button variant="outline" className="border-primary">
            <Text className="text-primary">Overridden border and text</Text>
          </Button>
          <Button size="lg" variant="destructive">
            <Text>Delete</Text>
          </Button>
        </View>
      </Section>
    </ScrollView>
  )
}
