// src/design-system/components/branding/brand-watermark/brand-watermark.tsx

import type { BrandWatermarkProps } from "@/design-system/components/branding/brand-watermark/brand-watermark.type";
import { ExternalLink } from "@/design-system/components/navigation/link/link";
import { P } from "@/design-system/components/typography/p/p";
import { APP_CONFIG } from "@/design-system/constants/_meta";
import { useThemeStore } from "@/design-system/stores/theme-store";

// ---------------------------------------------------------------------------

export const BrandWatermark = (props: BrandWatermarkProps) => {
  // Props
  const { ...restProps } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // States
  const currentYear = new Date().getFullYear();

  return (
    <P textAlign={"center"} color={"fg.muted"} {...restProps}>
      © {currentYear} powered by{" "}
      <ExternalLink
        href={APP_CONFIG.link}
        target={"_blank"}
        fontWeight={"semibold"}
        _hover={{
          color: `${colorPalette}.fg`,
        }}
      >
        {APP_CONFIG.poweredBy}
      </ExternalLink>
    </P>
  );
};
