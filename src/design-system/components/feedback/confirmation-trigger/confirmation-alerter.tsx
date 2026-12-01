// src/design-system/components/feedback/confirmation-trigger/confirmation-alerter.tsx

import { ConfirmationTrigger } from "@/design-system/components/feedback/confirmation-trigger/confirmation-trigger";
import { useConfirmationAlerterStore } from "@/design-system/components/feedback/confirmation-trigger/confirmation-alerter.store";

export const ConfirmationAlerter = () => {
  // Stores
  const items = useConfirmationAlerterStore((s) => s.items);

  return (
    <>
      {items.map(({ key, options }) => (
        <ConfirmationTrigger key={key} modalKey={key} {...options} />
      ))}
    </>
  );
};

