// src/design-system/components/media/video-player/video-player.tsx

"use client";

import { Box } from "@/design-system/components/layout/box/box";
import type { VideoPlayerProps } from "@/design-system/components/media/video-player/video-player.type";

export const VideoPlayer = (props: VideoPlayerProps) => {
  // Props
  const {
    src,
    poster,
    autoPlay = false,
    muted = false,
    loop = false,
    controls = true,
    playsInline = true,
    ...restProps
  } = props;

  return (
    <Box
      overflow={"hidden"}
      bg={"black"}
      w={"full"}
      {...restProps}
    >
      <video
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        controls={controls}
        playsInline={playsInline}
        style={{
          width: "100%",
          height: "100%",
          maxHeight: "80dvh",
          display: "block",
        }}
      />
    </Box>
  );
};

