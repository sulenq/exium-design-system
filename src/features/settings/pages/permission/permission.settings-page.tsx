// src/features/settings/pages/permission/permission.settings-page.tsx

"use client";

import { Button } from "@/design-system/components/button/button/button";
import { StateNoData } from "@/design-system/components/feedback/state-no-data/state.no-data";
import { Switch } from "@/design-system/components/input/switch/switch";
import { Box } from "@/design-system/components/layout/box/box";
import { Container } from "@/design-system/components/layout/container/container";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { useNavModalContext } from "@/design-system/components/overlay/nav-modal/nav-modal";
import { toast } from "@/design-system/components/toast";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import type {
  PermissionSettingsPageProps,
  SettingsPermissionState,
} from "@/features/settings/types/settings.type";
import { t } from "@/shared/libs/i18n";
import { useEffect, useRef, useState } from "react";

const BADGE_COLOR: Record<SettingsPermissionState, string> = {
  granted: "green",
  denied: "red",
  prompt: "neutral",
};

export const PermissionSettingsPage = (props: PermissionSettingsPageProps) => {
  // Props
  const { ...restProps } = props;

  // Contexts
  const { modalKey } = useNavModalContext();

  // States
  const [cameraState, setCameraState] =
    useState<SettingsPermissionState>("prompt");
  const [micState, setMicState] = useState<SettingsPermissionState>("prompt");
  const [locationState, setLocationState] =
    useState<SettingsPermissionState>("prompt");
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [isMicLoading, setIsMicLoading] = useState(false);
  const [isLocationLoading, setIsLocationLoading] = useState(false);

  // Handlers
  const handleToggleCamera = async (checked: boolean) => {
    if (!checked) {
      setCameraState("prompt");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState("denied");
      toast.error("Perangkat/browser ini tidak mendukung akses kamera.");
      return;
    }
    setIsCameraLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((track) => track.stop());
      setCameraState("granted");
      toast.success("Izin kamera diaktifkan.");
    } catch {
      setCameraState("denied");
      toast.error(
        "Izin kamera ditolak. Periksa izin situs pada browser Anda (pada Firefox, izin default hanya sementara).",
      );
    } finally {
      setIsCameraLoading(false);
    }
  };

  const handleToggleMic = async (checked: boolean) => {
    if (!checked) {
      setMicState("prompt");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicState("denied");
      toast.error("Perangkat/browser ini tidak mendukung akses mikrofon.");
      return;
    }
    setIsMicLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicState("granted");
      toast.success("Izin mikrofon diaktifkan.");
    } catch {
      setMicState("denied");
      toast.error(
        "Izin mikrofon ditolak. Periksa izin situs pada browser Anda (pada Firefox, izin default hanya sementara).",
      );
    } finally {
      setIsMicLoading(false);
    }
  };

  const handleToggleLocation = (checked: boolean) => {
    if (!checked) {
      setLocationState("prompt");
      return;
    }
    if (!("geolocation" in navigator)) {
      setLocationState("denied");
      toast.error("Perangkat/browser ini tidak mendukung akses lokasi.");
      return;
    }
    setIsLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setIsLocationLoading(false);
        setLocationState("granted");
        toast.success("Izin lokasi diaktifkan.");
      },
      (err) => {
        setIsLocationLoading(false);
        setLocationState("denied");
        if (err.code === err.PERMISSION_DENIED) {
          toast.error(
            "Izin lokasi ditolak. Pada Firefox, izin default hanya 'Allow Once' — aktifkan ulang lewat ikon izin di address bar.",
          );
          return;
        }
        toast.error(
          "Gagal mendapatkan lokasi. Pastikan GPS atau layanan lokasi perangkat aktif.",
        );
      },
      { timeout: 10000 },
    );
  };

  // Derived Values
  const badgeLabel: Record<SettingsPermissionState, string> = {
    granted: t["settings.permission.status.granted"](),
    denied: t["settings.permission.status.denied"](),
    prompt: t["settings.permission.status.prompt"](),
  };

  return (
    <Container.Root gap={4} w={"full"} {...restProps}>
      <Container.Body p={0}>
        <Switch.Root
          w={"full"}
          justifyContent={"space-between"}
          gap={4}
          p={4}
          cursor={"pointer"}
          loading={isCameraLoading}
          checked={cameraState === "granted"}
          onCheckedChange={(e) => {
            void handleToggleCamera(e.checked);
          }}
        >
          <VStack gap={1}>
            <HStack gap={2} align={"center"}>
              <P fontWeight={"medium"}>
                {t["settings.permission.camera.title"]()}
              </P>

              <Badge colorPalette={BADGE_COLOR[cameraState]} variant={"subtle"}>
                {badgeLabel[cameraState]}
              </Badge>
            </HStack>
            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.permission.camera.description"]()}
            </P>
          </VStack>

          <Switch.Control />
        </Switch.Root>

        <Separator borderColor={"bg.canvas"} />

        <HStack
          justify={"space-between"}
          align={"center"}
          gap={4}
          p={4}
          w={"full"}
        >
          <VStack gap={1}>
            <P fontWeight={"medium"}>
              {t["settings.permission.camera.test_title"]()}
            </P>
            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.permission.camera.test_description"]()}
            </P>
          </VStack>

          <CameraTester
            parentModalKey={modalKey}
            status={cameraState}
            onStatusChange={setCameraState}
          />
        </HStack>
      </Container.Body>

      <Container.Body p={0}>
        <Switch.Root
          w={"full"}
          justifyContent={"space-between"}
          gap={4}
          p={4}
          cursor={"pointer"}
          loading={isMicLoading}
          checked={micState === "granted"}
          onCheckedChange={(e) => {
            void handleToggleMic(e.checked);
          }}
        >
          <VStack gap={1}>
            <HStack gap={2} align={"center"}>
              <P fontWeight={"medium"}>
                {t["settings.permission.mic.title"]()}
              </P>
              <Badge colorPalette={BADGE_COLOR[micState]} variant={"subtle"}>
                {badgeLabel[micState]}
              </Badge>
            </HStack>
            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.permission.mic.description"]()}
            </P>
          </VStack>

          <Switch.Control />
        </Switch.Root>

        <Separator borderColor={"bg.canvas"} />

        <HStack
          justify={"space-between"}
          align={"center"}
          gap={4}
          p={4}
          w={"full"}
        >
          <VStack gap={1}>
            <P fontWeight={"medium"}>
              {t["settings.permission.mic.test_title"]()}
            </P>
            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.permission.mic.test_description"]()}
            </P>
          </VStack>

          <MicTester
            parentModalKey={modalKey}
            status={micState}
            onStatusChange={setMicState}
          />
        </HStack>
      </Container.Body>

      <Container.Body p={0}>
        <Switch.Root
          w={"full"}
          justifyContent={"space-between"}
          gap={4}
          p={4}
          cursor={"pointer"}
          loading={isLocationLoading}
          checked={locationState === "granted"}
          onCheckedChange={(e) => handleToggleLocation(e.checked)}
        >
          <VStack gap={1}>
            <HStack gap={2} align={"center"}>
              <P fontWeight={"medium"}>
                {t["settings.permission.location.title"]()}
              </P>
              <Badge
                colorPalette={BADGE_COLOR[locationState]}
                variant={"subtle"}
              >
                {badgeLabel[locationState]}
              </Badge>
            </HStack>
            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.permission.location.description"]()}
            </P>
          </VStack>

          <Switch.Control />
        </Switch.Root>

        <Separator borderColor={"bg.canvas"} />

        <HStack
          justify={"space-between"}
          align={"center"}
          gap={4}
          p={4}
          w={"full"}
        >
          <VStack gap={1}>
            <P fontWeight={"medium"}>
              {t["settings.permission.location.test_title"]()}
            </P>
            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.permission.location.test_description"]()}
            </P>
          </VStack>

          <LocationTester
            parentModalKey={modalKey}
            status={locationState}
            onStatusChange={setLocationState}
          />
        </HStack>
      </Container.Body>

      <P fontSize={"xs"} color={"fg.subtle"} px={1}>
        {t["settings.local_storage_hint"]()}
      </P>
    </Container.Root>
  );
};

const CameraTester = (props: {
  parentModalKey: string;
  status: SettingsPermissionState;
  onStatusChange: (next: SettingsPermissionState) => void;
}) => {
  // Props
  const { parentModalKey, status, onStatusChange } = props;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  // Hooks
  const disclosure = usePopDisclosure({
    modalKey: `${parentModalKey}.camera-test`,
  });

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // States
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Handlers
  const stopCameraStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
  };

  const startCameraStream = async () => {
    try {
      setIsLoading(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsActive(true);
      onStatusChange("granted");
    } catch {
      onStatusChange("denied");
      toast.error(t["settings.permission.camera.error_toast"]());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  const isGranted = status === "granted";

  return (
    <Modal.Root
      modalKey={disclosure.modalKey}
      opened={disclosure.isOpen}
      open={disclosure.open}
      close={() => {
        stopCameraStream();
        disclosure.close();
      }}
      size={"sm"}
    >
      <Modal.Trigger>
        <Button
          size={"xs"}
          variant={"outline"}
          disabled={!isGranted}
          onClick={() => disclosure.open()}
        >
          {t["settings.permission.camera.try_button"]()}
        </Button>
      </Modal.Trigger>

      <Modal.Content>
        <Modal.Header>
          <Modal.Title>
            {t["settings.permission.camera.modal_title"]()}
          </Modal.Title>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body>
          <VStack gap={3} w={"full"}>
            <Box
              w={"full"}
              aspectRatio={16 / 9}
              bg={"bg.subtle"}
              rounded={radii.component}
              overflow={"hidden"}
              border={"1px solid"}
              borderColor={"border.subtle"}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </Box>

            {!isActive && (
              <Button
                primary={true}
                w={"full"}
                loading={isLoading}
                onClick={() => {
                  void startCameraStream();
                }}
              >
                {t["settings.permission.camera.start_button"]()}
              </Button>
            )}

            {isActive && (
              <Button
                variant={"outline"}
                colorPalette={"red"}
                w={"full"}
                onClick={stopCameraStream}
              >
                {t["settings.permission.camera.stop_button"]()}
              </Button>
            )}
          </VStack>
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
};

const MicTester = (props: {
  parentModalKey: string;
  status: SettingsPermissionState;
  onStatusChange: (next: SettingsPermissionState) => void;
}) => {
  // Props
  const { parentModalKey, status, onStatusChange } = props;

  // Hooks
  const disclosure = usePopDisclosure({
    modalKey: `${parentModalKey}.mic-test`,
  });

  // Refs
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  // States
  const [isActive, setIsActive] = useState<boolean>(false);
  const [volumePct, setVolumePct] = useState<number>(0);

  // Handlers
  const stopMicTest = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    void audioCtxRef.current?.close();
    audioCtxRef.current = null;
    setVolumePct(0);
    setIsActive(false);
  };

  const startMicTest = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(dataArray);
        const avg =
          dataArray.reduce((sum, val) => sum + val, 0) / dataArray.length;
        setVolumePct(Math.min(100, Math.round((avg / 128) * 100)));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();

      setIsActive(true);
      onStatusChange("granted");
    } catch {
      onStatusChange("denied");
      toast.error(t["settings.permission.mic.error_toast"]());
    }
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      void audioCtxRef.current?.close();
    };
  }, []);

  const isGranted = status === "granted";

  return (
    <Modal.Root
      modalKey={disclosure.modalKey}
      opened={disclosure.isOpen}
      open={disclosure.open}
      close={() => {
        stopMicTest();
        disclosure.close();
      }}
      size={"sm"}
    >
      <Modal.Trigger>
        <Button
          size={"xs"}
          variant={"outline"}
          disabled={!isGranted}
          onClick={() => disclosure.open()}
        >
          {t["settings.permission.mic.try_button"]()}
        </Button>
      </Modal.Trigger>

      <Modal.Content>
        <Modal.Header>
          <Modal.Title>
            {t["settings.permission.mic.modal_title"]()}
          </Modal.Title>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body>
          <VStack gap={4} w={"full"}>
            <VStack gap={1.5} w={"full"}>
              <HStack justify={"space-between"} w={"full"}>
                <P fontSize={"sm"} color={"fg.muted"}>
                  {t["settings.permission.mic.level_label"]()}
                </P>
                <P fontSize={"sm"} fontWeight={"semibold"}>
                  {`${volumePct}%`}
                </P>
              </HStack>

              <Box
                w={"full"}
                h={"10px"}
                bg={"bg.subtle"}
                rounded={"full"}
                overflow={"hidden"}
              >
                <Box
                  h={"full"}
                  w={`${volumePct}%`}
                  bg={"green.500"}
                  transition={"width 80ms linear"}
                />
              </Box>
            </VStack>

            {!isActive && (
              <Button
                primary={true}
                w={"full"}
                onClick={() => {
                  void startMicTest();
                }}
              >
                {t["settings.permission.mic.start_button"]()}
              </Button>
            )}

            {isActive && (
              <Button
                variant={"outline"}
                colorPalette={"red"}
                w={"full"}
                onClick={stopMicTest}
              >
                {t["settings.permission.mic.stop_button"]()}
              </Button>
            )}
          </VStack>
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
};

const LocationTester = (props: {
  parentModalKey: string;
  status: SettingsPermissionState;
  onStatusChange: (next: SettingsPermissionState) => void;
}) => {
  // Props
  const { parentModalKey, status, onStatusChange } = props;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);
  // Hooks
  const disclosure = usePopDisclosure({
    modalKey: `${parentModalKey}.location-test`,
  });

  // States
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [address, setAddress] = useState<string | null>(null);
  const [addressError, setAddressError] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Handlers
  const handleDetectLocation = () => {
    if (!("geolocation" in navigator)) {
      onStatusChange("denied");
      return;
    }
    setIsLoading(true);
    setAddress(null);
    setAddressError(false);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({ lat, lng });
        onStatusChange("granted");

        void (async () => {
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&format=json&addressdetails=1`,
            );
            if (!response.ok) {
              throw new Error("Reverse geocoding failed");
            }
            const data = (await response.json()) as {
              display_name?: string;
            };
            setAddress(data.display_name ?? null);
            if (!data.display_name) {
              setAddressError(true);
            }
          } catch {
            setAddressError(true);
          } finally {
            setIsLoading(false);
          }
        })();
      },
      () => {
        onStatusChange("denied");
        setIsLoading(false);
        toast.error(t["settings.permission.location.error_toast"]());
      },
    );
  };

  const isGranted = status === "granted";

  return (
    <Modal.Root
      modalKey={disclosure.modalKey}
      opened={disclosure.isOpen}
      open={disclosure.open}
      close={disclosure.close}
      size={"sm"}
    >
      <Modal.Trigger>
        <Button
          size={"xs"}
          variant={"outline"}
          disabled={!isGranted}
          onClick={() => disclosure.open()}
        >
          {t["settings.permission.location.try_button"]()}
        </Button>
      </Modal.Trigger>

      <Modal.Content>
        <Modal.Header>
          <Modal.Title>
            {t["settings.permission.location.modal_title"]()}
          </Modal.Title>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body>
          <VStack gap={3} w={"full"}>
            {!coords && (
              <StateNoData
                title={"Belum ada data lokasi"}
                description={
                  "Tekan tombol deteksi di bawah untuk mengambil lokasi dan alamat saat ini."
                }
              />
            )}

            {!coords && (
              <StateNoData
                title={"Belum ada data lokasi"}
                description={
                  "Tekan tombol deteksi di bawah untuk mengambil lokasi dan alamat saat ini."
                }
              />
            )}

            {coords && (
              <VStack
                p={3}
                bg={"bg.subtle"}
                rounded={radii.component}
                gap={2}
                w={"full"}
              >
                {address && (
                  <VStack gap={0.5} w={"full"}>
                    <P fontSize={"xs"} color={"fg.subtle"}>
                      {"Alamat"}
                    </P>
                    <P fontSize={"sm"} fontWeight={"medium"}>
                      {address}
                    </P>
                  </VStack>
                )}

                {!address && addressError && (
                  <P fontSize={"xs"} color={"fg.subtle"}>
                    {"Gagal memuat alamat dari Nominatim."}
                  </P>
                )}

                {(address || addressError) && (
                  <Separator borderColor={"border.subtle"} />
                )}

                <VStack gap={0.5} w={"full"}>
                  <P fontSize={"sm"} fontWeight={"medium"}>
                    {t["settings.permission.location.latitude"]({
                      value: coords.lat.toFixed(6),
                    })}
                  </P>
                  <P fontSize={"sm"} fontWeight={"medium"}>
                    {t["settings.permission.location.longitude"]({
                      value: coords.lng.toFixed(6),
                    })}
                  </P>
                </VStack>
              </VStack>
            )}
          </VStack>
        </Modal.Body>

        <Modal.Footer>
          <Button
            primary={true}
            w={"full"}
            loading={isLoading}
            onClick={handleDetectLocation}
          >
            {t["settings.permission.location.detect_button"]()}
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  );
};
