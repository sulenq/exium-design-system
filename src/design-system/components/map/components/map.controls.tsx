// src/design-system/components/map/map/map.controls.tsx

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { Map3DToggle } from "@/design-system/components/map/components/map.controls/map.3d-toggle";
import { MapBasemapSelect } from "@/design-system/components/map/components/map.controls/map.basemap-select";
import { MapCompass } from "@/design-system/components/map/components/map.controls/map.compass";
import { MapLocate } from "@/design-system/components/map/components/map.controls/map.locate";
import { MapScale } from "@/design-system/components/map/components/map.controls/map.scale";
import { MapZoom } from "@/design-system/components/map/components/map.controls/map.zoom";

export const MapControls = (props: StackProps) => {
  return (
    <HStack
      className={"noScrollbar"}
      align={"end"}
      overflowX={"auto"}
      justify={"space-between"}
      gap={4}
      w={"full"}
      pointerEvents={"none"}
      {...props}
    >
      <HStack align={"end"} gap={4} pointerEvents={"none"} flexShrink={0}>
        <MapBasemapSelect />
        <MapScale mb={1} />
      </HStack>

      <HStack gap={3} pointerEvents={"none"} flexShrink={0}>
        <Map3DToggle />
        <MapZoom />
        <MapLocate />
        <MapCompass />
      </HStack>
    </HStack>
  );
};
