// src/features/settings/types/integration-settings.type.ts

export type ConnectedSessionItem = {
  id: string;
  deviceName: string;
  platform: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
};

export type HardwareDeviceItem = {
  id: string;
  name: string;
  category: string;
  connection: "Bluetooth" | "USB" | "LAN";
  connected: boolean;
};

