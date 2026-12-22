// src/features/panel/components/DirtyConfirmDialog.tsx

import { Button } from "@/design-system/components/button/button/button";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { Dialog } from "@/design-system/components/overlay/dialog/dialog";
import { P } from "@/design-system/components/typography/p/p";
import type { DirtyConfirmDialogProps } from "@/features/panel/types/panel.type";
import { t } from "@/shared/libs/i18n";

export const DirtyConfirmDialog = (props: DirtyConfirmDialogProps) => {
  // Props
  const { opened, onDiscard, onContinue } = props;

  return (
    <Dialog.Root
      modalKey={"context-panel-dirty-confirm"}
      opened={opened}
      close={onContinue}
      size={"xs"}
    >
      <Dialog.Content>
        <Dialog.Header>
          <P fontSize={"md"} fontWeight={"semibold"} textAlign={"center"}>
            {t["panel.dirty_dialog.title"]()}
          </P>
        </Dialog.Header>

        <Dialog.Body>
          <P fontSize={"sm"} color={"fg.muted"} textAlign={"center"}>
            {t["panel.dirty_dialog.description"]()}
          </P>
        </Dialog.Body>

        <Dialog.Footer>
          <HStack gap={2} w={"full"}>
            <Button variant={"outline"} flex={1} onClick={onContinue}>
              {t["panel.dirty_dialog.continue_button"]()}
            </Button>
            <Button colorPalette={"red"} flex={1} onClick={onDiscard}>
              {t["panel.dirty_dialog.discard_button"]()}
            </Button>
          </HStack>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
};

