// src/design-system/stores/types/app-config-store.type.ts

export type AppDateFormat = "dmy" | "mdy" | "ymd";

export type AppNumberFormat = "id-ID" | "en-US";

export type AppConfigStore = {
  dateFormat: AppDateFormat;
  setDateFormat: (dateFormat: AppDateFormat) => void;
  numberFormat: AppNumberFormat;
  setNumberFormat: (numberFormat: AppNumberFormat) => void;
};

