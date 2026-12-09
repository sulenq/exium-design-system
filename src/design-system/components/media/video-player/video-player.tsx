// src/design-system/components/media/video-player/video-player.tsx

"use client";

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Slider } from "@/design-system/components/input/slider/slider";
import { Center } from "@/design-system/components/layout/center/center";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import type { VideoPlayerProps } from "@/design-system/components/media/video-player/video-player.type";
import { P } from "@/design-system/components/typography/p/p";
import {
  CornersOutIcon,
  PauseIcon,
  PlayIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
} from "@phosphor-icons/react";
import { useRef, useState } from "react";

const PLAYBACK_SPEEDS = [1, 1.5, 2] as const;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export const VideoPlayer = (props: VideoPlayerProps) => {
  // Props
  const {
    src,
    poster,
    autoPlay = false,
    muted: initialMuted = false,
    loop = false,
    controls = true,
    playsInline = true,
    ...restProps
  } = props;

  // Refs
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // States
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(initialMuted);
  const [volume, setVolume] = useState(initialMuted ? 0 : 100);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(0);

  // Derived Values
  const playbackRate = PLAYBACK_SPEEDS[speedIndex];
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Handlers
  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    if (!nextMuted && video.volume === 0) {
      video.volume = 1;
      setVolume(100);
    }
    setIsMuted(nextMuted);
  };

  const handleVolumeChange = (nextPercent: number) => {
    const video = videoRef.current;
    if (!video) return;
    const clamped = Math.max(0, Math.min(100, nextPercent));
    video.volume = clamped / 100;
    video.muted = clamped === 0;
    setVolume(clamped);
    setIsMuted(clamped === 0);
  };

  const handleToggleSpeed = () => {
    const nextIndex = (speedIndex + 1) % PLAYBACK_SPEEDS.length;
    const nextRate = PLAYBACK_SPEEDS[nextIndex];
    setSpeedIndex(nextIndex);
    if (videoRef.current) {
      videoRef.current.playbackRate = nextRate;
    }
  };

  const handleSeek = (nextPercent: number) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const nextTime = (nextPercent / 100) * duration;
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().then(() => setIsFullscreen(false));
    } else {
      void el.requestFullscreen?.().then(() => setIsFullscreen(true));
    }
  };

  return (
    <VStack
      ref={containerRef}
      pos={"relative"}
      overflow={"hidden"}
      w={"full"}
      h={isFullscreen ? "100dvh" : "auto"}
      justify={isFullscreen ? "center" : undefined}
      bg={"black"}
      userSelect={"none"}
      {...restProps}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        muted={isMuted}
        loop={loop}
        playsInline={playsInline}
        onClick={controls ? togglePlay : undefined}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        style={{
          width: "100%",
          height: "100%",
          maxHeight: isFullscreen ? "100dvh" : "80dvh",
          objectFit: "contain",
          display: "block",
          cursor: controls ? "pointer" : undefined,
        }}
      />

      {controls && !isPlaying && (
        <Center pos={"absolute"} inset={0} pointerEvents={"none"} zIndex={1}>
          <Center
            w={12}
            h={12}
            rounded={"full"}
            bg={"blackAlpha.600"}
            color={"white"}
          >
            <AppIcon icon={PlayIcon} weight={"fill"} boxSize={6} />
          </Center>
        </Center>
      )}

      {controls && (
        <VStack
          pos={"absolute"}
          left={0}
          right={0}
          bottom={0}
          px={3}
          pt={6}
          pb={2}
          gap={1}
          zIndex={2}
        >
          <Slider
            size={"sm"}
            thickness={"thin"}
            bouncy={false}
            min={0}
            max={100}
            step={0.1}
            value={[progress]}
            onValueChange={(details) => handleSeek(details.value[0] ?? 0)}
            aria-label={["Seek"]}
          />

          {/* bottom controls */}
          <HStack justify={"space-between"} w={"full"}>
            <HStack gap={1}>
              <HStack
                align={"center"}
                bg={"bodyDarkAlpha"}
                rounded={"full"}
                p={1}
              >
                <IconButton
                  aria-label={isPlaying ? "Pause" : "Play"}
                  size={"xs"}
                  variant={"whiteAlphaGhost"}
                  rounded={"full"}
                  color={"white"}
                  onClick={togglePlay}
                >
                  <AppIcon
                    icon={isPlaying ? PauseIcon : PlayIcon}
                    weight={"fill"}
                  />
                </IconButton>
              </HStack>

              <HStack
                align={"center"}
                gap={1}
                pl={1}
                pr={4}
                bg={"bodyDarkAlpha"}
                rounded={"full"}
              >
                <IconButton
                  aria-label={isMuted ? "Unmute" : "Mute"}
                  size={"xs"}
                  variant={"whiteAlphaGhost"}
                  rounded={"full"}
                  color={"white"}
                  onClick={toggleMute}
                >
                  <AppIcon
                    icon={isMuted ? SpeakerSlashIcon : SpeakerHighIcon}
                    weight={"fill"}
                  />
                </IconButton>

                <Slider
                  size={"sm"}
                  thickness={"thin"}
                  bouncy={false}
                  colorPalette={"light"}
                  w={"64px"}
                  min={0}
                  max={100}
                  step={1}
                  value={[isMuted ? 0 : volume]}
                  onValueChange={(details) =>
                    handleVolumeChange(details.value[0] ?? 0)
                  }
                  aria-label={["Volume"]}
                />
              </HStack>

              <HStack
                align={"center"}
                px={3}
                bg={"bodyDarkAlpha"}
                rounded={"full"}
              >
                <P
                  fontSize={"xs"}
                  color={"white"}
                  fontFamily={"number"}
                  ml={1}
                  lineClamp={1}
                >
                  {`${formatTime(currentTime)} / ${formatTime(duration)}`}
                </P>
              </HStack>
            </HStack>

            <HStack
              align={"center"}
              gap={1}
              p={1}
              bg={"bodyDarkAlpha"}
              rounded={"full"}
            >
              <Button
                size={"xs"}
                rounded={"full"}
                variant={"whiteAlphaGhost"}
                color={"white"}
                onClick={handleToggleSpeed}
              >
                {`${playbackRate}x`}
              </Button>

              <IconButton
                size={"xs"}
                rounded={"full"}
                variant={"whiteAlphaGhost"}
                color={"white"}
                aria-label={"Fullscreen"}
                onClick={handleFullscreen}
              >
                <AppIcon icon={CornersOutIcon} />
              </IconButton>
            </HStack>
          </HStack>
        </VStack>
      )}
    </VStack>
  );
};
