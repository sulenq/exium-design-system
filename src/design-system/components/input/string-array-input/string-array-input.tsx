// src/design-system/components/input/string-array-input/string-array-input.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { FieldContext } from "@/design-system/components/input/context/field.context";
import { Input } from "@/design-system/components/input/input/input";
import type { StringArrayInputProps } from "@/design-system/components/input/string-array-input/string-array-input.type";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { PlusIcon, TrashIcon } from "@phosphor-icons/react";

export const StringArrayInput = (props: StringArrayInputProps) => {
  // Props
  const {
    label,
    value = [],
    onChange,
    placeholder = "",
    addButtonText = t["string_array_input.add_item"](),
    emptyText = t["string_array_input.empty"](),
    itemPrefix,
    maxItems,
  } = props;

  // Handlers
  const handleAddItem = () => {
    if (maxItems && value.length >= maxItems) return;
    onChange?.([...value, ""]);
  };

  const handleItemChange = (index: number, nextText: string) => {
    const nextList = [...value];
    nextList[index] = nextText;
    onChange?.(nextList);
  };

  const handleRemoveItem = (index: number) => {
    const nextList = value.filter((_, idx) => idx !== index);
    onChange?.(nextList);
  };

  const canAdd = !maxItems || value.length < maxItems;

  return (
    <FieldContext.Provider value={null}>
      <VStack align={"stretch"} gap={3} w={"full"}>
        {label && <P fontWeight={"medium"}>{label}</P>}

        {isEmptyArray(value) && (
          <P fontSize={"xs"} color={"fg.muted"} py={1}>
            {emptyText}
          </P>
        )}

        {!isEmptyArray(value) && (
          <VStack align={"stretch"} gap={2} w={"full"}>
            {value.map((item, index) => (
              <HStack key={index} gap={2} align={"center"} w={"full"}>
                {itemPrefix && (
                  <P fontSize={"xs"} color={"fg.muted"} fontWeight={"medium"}>
                    {itemPrefix}
                  </P>
                )}

                <Input
                  value={item}
                  placeholder={placeholder}
                  onChange={(e) => handleItemChange(index, e.target.value)}
                  w={"full"}
                />

                <IconButton
                  type={"button"}
                  aria-label={`Hapus item ke-${index + 1}`}
                  variant={"outline"}
                  color={"fg.muted"}
                  tooltip={t["action.remove"]()}
                  onClick={() => handleRemoveItem(index)}
                >
                  <AppIcon icon={TrashIcon} />
                </IconButton>
              </HStack>
            ))}
          </VStack>
        )}

        {canAdd && (
          <Button
            type={"button"}
            variant={"outline"}
            onClick={handleAddItem}
            w={"full"}
          >
            <AppIcon icon={PlusIcon} />
            {addButtonText}
          </Button>
        )}
      </VStack>
    </FieldContext.Provider>
  );
};
