import type { ReactNode } from "react"

import {
  IconArrowRight,
  IconBarbell,
  IconCalendar,
  IconChartBar,
  IconCheck,
  IconHome,
  IconPlus,
  IconRun,
  IconSchool,
  IconSearch,
  IconSettings,
  IconTarget,
  IconTrash,
} from "@tabler/icons-react-native"

import { useState } from "react"
import { ScrollView, View } from "react-native"

import { Text } from "@/components/ui/text"
import { Icon } from "@/components/ui/icon"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { IconTile } from "@/components/ui/icon-tile"
import { ProgressRing } from "@/components/ui/progress-ring"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import {
  Insight,
  InsightDescription,
  InsightTitle,
} from "@/components/ui/insight"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// Class names must be literal strings so Tailwind generates them.
const PALETTE = [
  { name: "Eucalyptus", hex: "#304C49", className: "bg-eucalyptus" },
  { name: "Sage", hex: "#6B8D80", className: "bg-sage" },
  { name: "Mist", hex: "#DDE8E0", className: "bg-mist" },
  { name: "Ivory", hex: "#F8F7F3", className: "bg-ivory" },
  { name: "Linen", hex: "#FCFBF8", className: "bg-linen" },
  { name: "White", hex: "#FFFFFF", className: "bg-white" },
  { name: "Slate", hex: "#1F2A28", className: "bg-slate" },
  { name: "Stone", hex: "#5B6B66", className: "bg-stone" },
  { name: "Haze", hex: "#E3E8E6", className: "bg-haze" },
  { name: "Success", hex: "#16A34A", className: "bg-success" },
  { name: "Warning", hex: "#F59E0B", className: "bg-warning" },
  { name: "Error", hex: "#EF4444", className: "bg-error" },
  { name: "Info", hex: "#3B82F6", className: "bg-info" },
] as const

const TOKENS = [
  { name: "background", className: "bg-background" },
  { name: "foreground", className: "bg-foreground" },
  { name: "card", className: "bg-card" },
  { name: "primary", className: "bg-primary" },
  { name: "secondary", className: "bg-secondary" },
  { name: "muted", className: "bg-muted" },
  { name: "muted-foreground", className: "bg-muted-foreground" },
  { name: "accent", className: "bg-accent" },
  { name: "destructive", className: "bg-destructive" },
  { name: "border / input", className: "bg-border" },
  { name: "ring", className: "bg-ring" },
] as const

const ICONS = [
  { name: "Home", icon: IconHome },
  { name: "Run", icon: IconRun },
  { name: "Barbell", icon: IconBarbell },
  { name: "Calendar", icon: IconCalendar },
  { name: "Chart", icon: IconChartBar },
  { name: "Target", icon: IconTarget },
  { name: "School", icon: IconSchool },
  { name: "Settings", icon: IconSettings },
] as const

const BUTTON_VARIANTS = [
  "default",
  "secondary",
  "destructive",
  "outline",
  "ghost",
  "link",
] as const

function Section({ title, children }: { title: string, children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text role="heading" className="text-xl font-semibold">{title}</Text>
      {children}
    </View>
  )
}

function Group({ label, children }: { label: string, children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="text-sm font-medium text-muted-foreground">{label}</Text>
      {children}
    </View>
  )
}

function Swatch({ name, detail, className }: { name: string, detail?: string, className: string }) {
  return (
    <View className="w-[30%] gap-1.5">
      <View className={`h-14 rounded-xl border border-border ${className}`} />
      <Text className="text-xs font-medium">{name}</Text>
      {detail !== undefined
        ? <Text className="text-xs text-muted-foreground">{detail}</Text>
        : null
      }
    </View>
  )
}

function ColorsSection() {
  return (
    <Section title="Colors">
      <Group label="Palette">
        <View className="flex-row flex-wrap gap-x-[5%] gap-y-3">
          {PALETTE.map(color => (
            <Swatch
              key={color.name}
              name={color.name}
              detail={color.hex}
              className={color.className}
            />
          ))}
        </View>
      </Group>
      <Group label="Semantic tokens">
        <View className="flex-row flex-wrap gap-x-[5%] gap-y-3">
          {TOKENS.map(token => (
            <Swatch
              key={token.name}
              name={token.name}
              className={token.className}
            />
          ))}
        </View>
      </Group>
    </Section>
  )
}

function ButtonsSection() {
  return (
    <Section title="Buttons">
      <Group label="Variants">
        {BUTTON_VARIANTS.map(variant => (
          <Button key={variant} variant={variant}>
            <Text className="capitalize">{variant}</Text>
          </Button>
        ))}
      </Group>
      <Group label="Disabled">
        {BUTTON_VARIANTS.map(variant => (
          <Button key={variant} variant={variant} disabled>
            <Text className="capitalize">{variant}</Text>
          </Button>
        ))}
      </Group>
      <Group label="Sizes">
        <View className="flex-row flex-wrap items-center gap-3">
          <Button size="sm">
            <Text>Small</Text>
          </Button>
          <Button>
            <Text>Default</Text>
          </Button>
          <Button size="lg">
            <Text>Large</Text>
          </Button>
        </View>
      </Group>
      <Group label="With icon">
        <Button>
          <Text>Continue</Text>
          <Icon as={IconArrowRight} />
        </Button>
        <Button variant="outline">
          <Icon as={IconPlus} />
          <Text>Add exercise</Text>
        </Button>
      </Group>
      <Group label="Icon only">
        <View className="flex-row gap-3">
          <Button
            size="icon"
            aria-label="Add"
          >
            <Icon as={IconPlus} />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            aria-label="Settings"
          >
            <Icon as={IconSettings} />
          </Button>
          <Button
            size="icon"
            variant="outline"
            aria-label="Search"
          >
            <Icon as={IconSearch} />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Calendar"
          >
            <Icon as={IconCalendar} />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            aria-label="Delete"
          >
            <Icon as={IconTrash} />
          </Button>
        </View>
      </Group>
    </Section>
  )
}

function InputsSection() {
  const [search, setSearch] = useState("")
  const [name, setName] = useState("")
  return (
    <Section title="Inputs">
      <Group label="Search (with icon)">
        <Input
          icon={IconSearch}
          value={search}
          onChangeText={setSearch}
          placeholder="Search exercises"
          returnKeyType="search"
          aria-label="Search exercises"
        />
      </Group>
      <Group label="Text (tap to see focus)">
        <Input
          value={name}
          onChangeText={setName}
          placeholder="Your name"
          autoComplete="name"
          textContentType="name"
          aria-label="Your name"
        />
      </Group>
      <Group label="Disabled">
        <Input
          value="Lower back"
          editable={false}
          aria-label="Region"
        />
      </Group>
    </Section>
  )
}

function SelectionSection() {
  const [pain, setPain] = useState<string | undefined>("sharp")
  const [sync, setSync] = useState(true)
  const [notes, setNotes] = useState(false)
  const [sounds, setSounds] = useState(false)
  const [reminders, setReminders] = useState(true)
  return (
    <Section title="Selection">
      <Group label="Checkbox">
        <View className="gap-3">
          <View className="flex-row items-center gap-3">
            <Checkbox
              checked={reminders}
              onCheckedChange={setReminders}
              aria-label="Daily reminders"
            />
            <Text>Daily reminders</Text>
          </View>
          <View className="flex-row items-center gap-3">
            <Checkbox
              checked={notes}
              onCheckedChange={setNotes}
              aria-label="Session notes"
            />
            <Text>Session notes</Text>
          </View>
          <View className="flex-row items-center gap-3">
            <Checkbox
              checked
              disabled
              aria-label="Disabled, checked"
            />
            <Text className="text-muted-foreground">Disabled</Text>
          </View>
        </View>
      </Group>
      <Group label="Radio group">
        <RadioGroup
          value={pain}
          onValueChange={setPain}
        >
          {[
            { value: "sharp", label: "Sharp" },
            { value: "dull", label: "Dull or aching" },
            { value: "burning", label: "Burning" },
          ].map(option => (
            <View
              key={option.value}
              className="flex-row items-center gap-3"
            >
              <RadioGroupItem
                value={option.value}
                aria-label={option.label}
              />
              <Text>{option.label}</Text>
            </View>
          ))}
        </RadioGroup>
      </Group>
      <Group label="Switch">
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text>Sync progress</Text>
            <Switch
              value={sync}
              onValueChange={setSync}
              aria-label="Sync progress"
            />
          </View>
          <View className="flex-row items-center justify-between">
            <Text>Exercise sounds</Text>
            <Switch
              value={sounds}
              onValueChange={setSounds}
              aria-label="Exercise sounds"
            />
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-muted-foreground">Disabled</Text>
            <Switch
              value
              disabled
              aria-label="Disabled"
            />
          </View>
        </View>
      </Group>
    </Section>
  )
}

function CardsSection() {
  return (
    <Section title="Cards">
      <Group label="Default">
        <Card>
          <IconTile icon={IconRun} />
          <CardHeader>
            <CardTitle>Hip mobility</CardTitle>
            <CardDescription>3 exercises, about 10 minutes</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={40} />
          </CardContent>
        </Card>
      </Group>
      <Group label="Tinted">
        <Card variant="tinted" className="relative">
          <CardHeader>
            <CardTitle>Your plan this week</CardTitle>
            <CardDescription>
              Four short sessions to ease lower back stiffness.
            </CardDescription>
          </CardHeader>
          <Button className="self-start" size="sm">
            <Text>View plan</Text>
          </Button>
        </Card>
      </Group>
    </Section>
  )
}

function ProgressSection() {
  return (
    <Section title="Progress">
      <Group label="Ring">
        <View className="flex-row items-center gap-6">
          <ProgressRing value={75} aria-label="Weekly goal">
            <Text className="text-xl font-semibold">75%</Text>
          </ProgressRing>
          <ProgressRing
            value={100}
            size={72}
            strokeWidth={8}
            aria-label="Session complete"
          >
            <Icon
              as={IconCheck}
              size={28}
              strokeWidth={2.5}
              className="text-primary"
            />
          </ProgressRing>
          <ProgressRing
            value={30}
            size={48}
            strokeWidth={6}
            aria-label="Assessment progress"
          />
        </View>
      </Group>
      <Group label="Bar">
        <View className="gap-3">
          <Progress value={60} aria-label="Program progress" />
          <Progress value={15} aria-label="Assessment progress" />
        </View>
      </Group>
    </Section>
  )
}

function InsightSection() {
  return (
    <Section title="Insight">
      <Insight>
        <InsightTitle>Mornings look easier</InsightTitle>
        <InsightDescription>
          You report less stiffness after your morning sessions.
          {" "}
          Try keeping them before noon.
        </InsightDescription>
      </Insight>
    </Section>
  )
}

function IconsSection() {
  return (
    <Section title="Iconography">
      <Group label="Tabler icons on tiles">
        <View className="flex-row flex-wrap gap-3">
          {ICONS.map(item => (
            <IconTile key={item.name} icon={item.icon} />
          ))}
        </View>
      </Group>
      <Group label="Tile sizes">
        <View className="flex-row items-center gap-3">
          <IconTile icon={IconTarget} size="sm" />
          <IconTile icon={IconTarget} />
          <IconTile icon={IconTarget} size="lg" />
        </View>
      </Group>
      <Group label="Plain icons">
        <View className="flex-row items-center gap-5">
          <Icon
            as={IconHome}
            size={24}
          />
          <Icon
            as={IconCalendar}
            size={24}
            className="text-primary"
          />
          <Icon
            as={IconChartBar}
            size={24}
            className="text-muted-foreground"
          />
          <Icon
            as={IconTrash}
            size={24}
            className="text-destructive"
          />
        </View>
      </Group>
    </Section>
  )
}

export default function DesignSystemScreen() {
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="gap-10 px-4 pt-4 pb-12"
      keyboardShouldPersistTaps="handled"
    >
      <ColorsSection />
      <ButtonsSection />
      <InputsSection />
      <SelectionSection />
      <CardsSection />
      <ProgressSection />
      <InsightSection />
      <IconsSection />
    </ScrollView>
  )
}
