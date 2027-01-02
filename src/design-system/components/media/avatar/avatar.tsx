// src/design-system/components/media/avatar/avatar.tsx

import type {
  AvatarFallbackProps,
  AvatarImageProps,
  AvatarProps,
  AvatarRootProps,
} from "@/design-system/components/media/avatar/avatar.type";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { Avatar as ChakraAvatar } from "@chakra-ui/react";
import { UserIcon } from "@phosphor-icons/react";
import { forwardRef } from "react";

// Closed Component
export const Avatar = forwardRef<HTMLDivElement, AvatarProps>((props, ref) => {
  // Props
  const { name, src, srcSet, loading, icon, fallback, children, ...restProps } =
    props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  return (
    <ChakraAvatar.Root ref={ref} colorPalette={colorPalette} {...restProps}>
      <ChakraAvatar.Fallback
        name={name || undefined}
        display={"flex"}
        alignItems={"center"}
        justifyContent={"center"}
        w={"full"}
        h={"full"}
        lineHeight={1}
      >
        {icon || fallback || (
          <UserIcon
            weight={"light"}
            color={"var(--chakra-colors-fg-subtle)"}
            style={{
              width: "48%",
              height: "48%",
              display: "block",
              flexShrink: 0,
            }}
          />
        )}
      </ChakraAvatar.Fallback>

      {src && (
        <ChakraAvatar.Image src={src} srcSet={srcSet} loading={loading} />
      )}

      {children}
    </ChakraAvatar.Root>
  );
});

// Compound Parts
const AvatarRoot = forwardRef<HTMLDivElement, AvatarRootProps>((props, ref) => {
  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  return <ChakraAvatar.Root ref={ref} colorPalette={colorPalette} {...props} />;
});

const AvatarImage = forwardRef<HTMLImageElement, AvatarImageProps>(
  (props, ref) => {
    return <ChakraAvatar.Image ref={ref} {...props} />;
  },
);

const AvatarFallback = forwardRef<HTMLDivElement, AvatarFallbackProps>(
  (props, ref) => {
    return <ChakraAvatar.Fallback ref={ref} {...props} />;
  },
);

const AvatarIcon = ChakraAvatar.Icon;

export const AvatarPrimitive = {
  Root: AvatarRoot,
  Image: AvatarImage,
  Fallback: AvatarFallback,
  Icon: AvatarIcon,
};
