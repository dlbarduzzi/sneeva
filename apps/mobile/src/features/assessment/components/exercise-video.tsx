import type { ModuleVideo } from "@/features/assessment/types"

import { useEvent } from "expo"
import { useState } from "react"
import { Pressable, ScrollView, StyleSheet, View } from "react-native"
import { useReducedMotion } from "react-native-reanimated"
import { useVideoPlayer, VideoView } from "expo-video"
import { IconPlayerPauseFilled, IconPlayerPlayFilled } from "@tabler/icons-react-native"

import { Icon } from "@/components/ui/icon"
import { Text } from "@/components/ui/text"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

import { env } from "@/lib/env"

type ReadyVideo = ModuleVideo & { url: string }

type PlayerProps = {
  video: ReadyVideo
  // The only clip on the screen starts by itself; several moving at once would be distracting.
  only: boolean
}

function VideoPlayer({ video, only }: PlayerProps) {
  const source = { uri: new URL(video.url, env.EXPO_PUBLIC_API_URL).href, useCaching: true }
  const reduceMotion = useReducedMotion()
  const [hasFrame, setHasFrame] = useState(false)

  const player = useVideoPlayer(source, (p) => {
    p.loop = true
    p.muted = true
    p.audioMixingMode = "mixWithOthers"
    if (only && !reduceMotion) {
      p.play()
    }
  })
  const { status } = useEvent(player, "statusChange", { status: player.status })
  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing })

  async function retry() {
    setHasFrame(false)
    await player.replaceAsync(source)
    player.play()
  }

  if (status === "error") {
    const name = only ? "The video" : `The "${video.title}" video`
    return (
      <View className="items-start gap-3 rounded-2xl bg-muted p-4">
        <Text className="text-muted-foreground">
          {`${name} didn't load. You can still follow the steps below.`}
        </Text>
        <Button variant="outline" onPress={() => void retry()}>
          <Text>Try again</Text>
        </Button>
      </View>
    )
  }

  return (
    <View className="aspect-video overflow-hidden rounded-2xl bg-muted">
      <VideoView
        player={player}
        nativeControls={false}
        contentFit="contain"
        allowsVideoFrameAnalysis={false}
        surfaceType="textureView"
        style={StyleSheet.absoluteFill}
        onFirstFrameRender={() => setHasFrame(true)}
      />
      <Pressable
        role="button"
        aria-label={`${isPlaying ? "Pause" : "Play"} video, ${video.title}`}
        className="absolute inset-0 items-end justify-end p-3"
        onPress={() => isPlaying ? player.pause() : player.play()}
      >
        {hasFrame ? (
          <View className="size-11 items-center justify-center rounded-full bg-card">
            <Icon as={isPlaying ? IconPlayerPauseFilled : IconPlayerPlayFilled} />
          </View>
        ) : null}
      </Pressable>
      {hasFrame ? null : (
        <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
          <Spinner />
        </View>
      )}
    </View>
  )
}

function VideoPlaceholder({ title }: { title: string }) {
  return (
    <View
      role="img"
      aria-label={`Video coming soon, ${title}`}
      className="aspect-video items-center justify-center gap-3 rounded-2xl bg-muted"
    >
      <View className="size-14 items-center justify-center rounded-full bg-card">
        <Icon as={IconPlayerPlayFilled} size={24} className="text-muted-foreground" />
      </View>
      <Text className="text-sm text-muted-foreground">Video coming soon</Text>
      <View className="absolute inset-x-4 bottom-4 h-1 rounded-full bg-card" />
    </View>
  )
}

function ExerciseVideo({ video, only }: { video: ModuleVideo, only: boolean }) {
  const { title, url } = video
  return url === null
    ? <VideoPlaceholder title={title} />
    : <VideoPlayer video={{ title, url }} only={only} />
}

function ExerciseVideos({ videos }: { videos: ModuleVideo[] }) {
  if (videos.length === 0) {
    return null
  }
  if (videos.length === 1) {
    return videos.map(video => <ExerciseVideo key={video.title} video={video} only />)
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="-mx-5"
      contentContainerClassName="gap-3 px-5"
    >
      {videos.map(video => (
        <View key={video.title} className="w-72 gap-2">
          <ExerciseVideo video={video} only={false} />
          <Text className="px-1 text-sm font-medium">{video.title}</Text>
        </View>
      ))}
    </ScrollView>
  )
}

export { ExerciseVideos }
