import { Pressable } from "react-native"
import { IconChevronLeft } from "@tabler/icons-react-native"

import { Icon } from "@/components/ui/icon"

type HeaderBackButtonProps = {
  label: string
  onPress: () => void
}

function HeaderBackButton({ label, onPress }: HeaderBackButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      hitSlop={8}
      onPress={onPress}
      className="size-11 items-center justify-center active:opacity-60"
    >
      <Icon as={IconChevronLeft} size={24} />
    </Pressable>
  )
}

export { HeaderBackButton, type HeaderBackButtonProps }
