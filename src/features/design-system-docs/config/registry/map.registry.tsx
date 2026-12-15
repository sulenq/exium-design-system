import { SquaresFourIcon, StackIcon } from "@phosphor-icons/react";
import { Button } from "@/design-system/components/button/button/button";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { BaseMap, Map } from "@/design-system/components/map/components/map";
import { MapLayerManagementPanel } from "@/design-system/components/map/components/map.controls/map.layer-management-panel";
import { MapDrawControls } from "@/design-system/components/map/components/map.draw-controls";
import { MapFeatureInfoPanel } from "@/design-system/components/map/components/map.feature-info-panel";
import type { GenericMapLayer } from "@/design-system/components/map/types/map.layer-management.type";
import { useMapFeatureInfoStore } from "@/design-system/components/map/stores/map.feature-info.store";
import { useMapDrawStore } from "@/design-system/components/map/stores/map.draw.store";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";
import type { ReactNode } from "react";

export const MAP_DOCS: Record<string, ComponentDocSpec> = {
  map: {
    key: "map",
    title: "Map",
    category: "Map",
    description:
      "Peta MapLibre lengkap: basemap, layer dari config, gambar poligon, info fitur, pencarian, kontrol, dan koordinat. Komponen ini generik: data domain dipasang lewat `layers`, dan kontrol layer lewat slot `layerManagement`.",
    importPath: `import { Map } from "@/design-system/components/map/components/map";`,
    component: Map,
    defaultProps: {},
    propsSpec: [
      {
        name: "layers",
        type: "MapLayerConfig[]",
        required: true,
        description:
          "Layer WFS, WMS, raster, atau vector tile. `appearance` menentukan warna, ikon, dan label tiap layer.",
      },
      {
        name: "layerManagement",
        type: "ReactNode",
        description:
          "Kontrol layer di kanan atas, misalnya MapLayerManagementPanel berisi katalog layer app.",
      },
      {
        name: "onDrawFinish",
        type: "(feature, points) => void",
        description: "Dipanggil saat poligon selesai digambar.",
      },
      {
        name: "styleUrl",
        type: "string",
        description: "Ganti style basemap.",
      },
    ],
    generateCode: () =>
      `<Map layers={[]} layerManagement={<DemoLayerManagement />} />`,
    renderPlayground: () =>
      (() => {
        const DEMO_LAYERS: GenericMapLayer[] = [
          {
            id: "demo:padang_penggembalaan",
            title: "Padang penggembalaan",
            bbox: [106.7, -6.35, 106.95, -6.1] as [
              number,
              number,
              number,
              number,
            ],
            zIndex: 2,
            appearance: {
              colorPalette: "green",
              icon: SquaresFourIcon,
              categoryLabel: "Area",
            },
          },
          {
            id: "demo:kandang",
            title: "Lokasi kandang",
            bbox: [106.7, -6.35, 106.95, -6.1] as [
              number,
              number,
              number,
              number,
            ],
            zIndex: 1,
            appearance: {
              colorPalette: "blue",
              icon: StackIcon,
              categoryLabel: "Titik",
            },
          },
        ];
        const MapFrame = (props: { children?: ReactNode; h?: string }) => {
          // Props
          const { children, h = "420px" } = props;

          return (
            <Box
              pos={"relative"}
              w={"full"}
              h={h}
              overflow={"hidden"}
              rounded={"md"}
              border={"1px solid"}
              borderColor={"border.subtle"}
            >
              {children}
            </Box>
          );
        };
        const DemoLayerManagement = () => (
          <MapLayerManagementPanel<GenericMapLayer>
            title={"Manajemen Layer"}
            layers={DEMO_LAYERS}
            showSymbology={false}
          />
        );
        return (
          <MapFrame h={"480px"}>
            <Map layers={[]} layerManagement={<DemoLayerManagement />} />
          </MapFrame>
        );
      })(),
  },

  map_draw_controls: {
    key: "map_draw_controls",
    title: "MapDrawControls",
    category: "Map",
    description:
      "Kontrol untuk menggambar poligon di peta, misalnya batas lahan. Hasil dikirim lewat `onDrawFinish` pada Map.",
    importPath: `import { MapDrawControls } from "@/design-system/components/map/components/map.draw-controls";`,
    component: MapDrawControls,
    defaultProps: {},
    propsSpec: [],
    generateCode: () => `<MapDrawControls />`,
    renderPlayground: () =>
      (() => {
        const MapDrawDemo = () => {
          // Stores
          const { isDrawing, start, cancel } = useMapDrawStore();

          return (
            <VStack w={"full"} gap={2} align={"stretch"}>
              <HStack gap={2}>
                <Button
                  size={"sm"}
                  variant={"solid"}
                  colorPalette={isDrawing ? "red" : "blue"}
                  onClick={() => (isDrawing ? cancel() : start("polygon"))}
                >
                  {isDrawing ? "Batal Draw" : "Mulai Draw Polygon"}
                </Button>
                <Button size={"sm"} onClick={() => cancel()}>
                  {"Reset Polygon"}
                </Button>
              </HStack>
              {(() => {
                const MapFrame = (props: {
                  children?: ReactNode;
                  h?: string;
                }) => {
                  // Props
                  const { children, h = "420px" } = props;

                  return (
                    <Box
                      pos={"relative"}
                      w={"full"}
                      h={h}
                      overflow={"hidden"}
                      rounded={"md"}
                      border={"1px solid"}
                      borderColor={"border.subtle"}
                    >
                      {children}
                    </Box>
                  );
                };
                return (
                  <MapFrame h={"420px"}>
                    <Map layers={[]} />
                  </MapFrame>
                );
              })()}
            </VStack>
          );
        };
        return <MapDrawDemo />;
      })(),
  },

  map_feature_info_panel: {
    key: "map_feature_info_panel",
    title: "MapFeatureInfoPanel",
    category: "Map",
    description:
      "Panel atribut fitur yang diklik di peta, dengan pencarian atribut dan zoom ke fitur. Warna dan label kategori mengikuti `appearance` layer asal fitur.",
    importPath: `import { MapFeatureInfoPanel } from "@/design-system/components/map/components/map.feature-info-panel";`,
    component: MapFeatureInfoPanel,
    defaultProps: {},
    propsSpec: [],
    generateCode: () => `<MapFeatureInfoPanel
  feature={DEMO_FEATURE}
  onClose={() => {}}
/>`,
    renderPlayground: () =>
      (() => {
        const FeatureInfoDemo = () => {
          // Stores
          const setSelectedFeature = useMapFeatureInfoStore(
            (s) => s.setSelectedFeature,
          );
          const clearFeatureInfo = useMapFeatureInfoStore(
            (s) => s.clearFeatureInfo,
          );

          return (() => {
            const DEMO_LAYERS: GenericMapLayer[] = [
              {
                id: "demo:padang_penggembalaan",
                title: "Padang penggembalaan",
                bbox: [106.7, -6.35, 106.95, -6.1] as [
                  number,
                  number,
                  number,
                  number,
                ],
                zIndex: 2,
                appearance: {
                  colorPalette: "green",
                  icon: SquaresFourIcon,
                  categoryLabel: "Area",
                },
              },
              {
                id: "demo:kandang",
                title: "Lokasi kandang",
                bbox: [106.7, -6.35, 106.95, -6.1] as [
                  number,
                  number,
                  number,
                  number,
                ],
                zIndex: 1,
                appearance: {
                  colorPalette: "blue",
                  icon: StackIcon,
                  categoryLabel: "Titik",
                },
              },
            ];
            const MapFrame = (props: { children?: ReactNode; h?: string }) => {
              // Props
              const { children, h = "420px" } = props;

              return (
                <Box
                  pos={"relative"}
                  w={"full"}
                  h={h}
                  overflow={"hidden"}
                  rounded={"md"}
                  border={"1px solid"}
                  borderColor={"border.subtle"}
                >
                  {children}
                </Box>
              );
            };
            const MapSlot = (props: {
              children: ReactNode;
              top?: number | string;
              right?: number | string;
              bottom?: number | string;
              left?: number | string;
            }) => {
              // Props
              const { children, ...position } = props;

              return (
                <Box
                  pos={"absolute"}
                  zIndex={10}
                  pointerEvents={"auto"}
                  {...position}
                >
                  {children}
                </Box>
              );
            };
            return (
              <MapFrame>
                <BaseMap>
                  <MapSlot top={"60px"} right={4}>
                    <MapFeatureInfoPanel />
                  </MapSlot>
                  <MapSlot top={4} left={4}>
                    <HStack gap={2}>
                      <Button
                        size={"sm"}
                        variant={"glass"}
                        onClick={() =>
                          setSelectedFeature({
                            id: "demo-1",
                            layerId: DEMO_LAYERS[0].id,
                            title: "Padang penggembalaan Blok C",
                            appearance: DEMO_LAYERS[0].appearance,
                            properties: {
                              luas_ha: 12.4,
                              kapasitas_ekor: 40,
                              pengelola: "Kelompok Tani Makmur",
                            },
                            geometry: null,
                          })
                        }
                      >
                        {"Simulasikan klik fitur"}
                      </Button>
                      <Button
                        size={"sm"}
                        variant={"glass"}
                        onClick={clearFeatureInfo}
                      >
                        {"Reset"}
                      </Button>
                    </HStack>
                  </MapSlot>
                </BaseMap>
              </MapFrame>
            );
          })();
        };
        return <FeatureInfoDemo />;
      })(),
  },
};
