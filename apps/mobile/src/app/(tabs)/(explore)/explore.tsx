import { Text } from "@/components/ui/text"
import { Screen } from "@/components/ui/screen"
import { ListRow, ListSection } from "@/components/ui/list"

const SAMPLE_ITEMS = [
  {
    id: "1",
    title: "Getting started",
    description: "Learn the basics of Sneeva.",
  },
  {
    id: "2",
    title: "Trending",
    description: "See what's popular right now.",
  },
  {
    id: "3",
    title: "Collections",
    description: "Curated picks for you.",
  },
] as const

export default function ExploreScreen() {
  return (
    <Screen title="Explore">
      <ListSection>
        {SAMPLE_ITEMS.map(item => (
          <ListRow key={item.id} className="gap-1">
            <Text className="font-semibold">{item.title}</Text>
            <Text className="text-muted-foreground">{item.description}</Text>
          </ListRow>
        ))}
      </ListSection>
    </Screen>
  )
}
