// src/design-system/components/formula-builder/components/formula-visual-builder.tsx

"use client";

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import {
  FORMULA_FUNCTION_MAP,
  FORMULA_FUNCTIONS,
  FORMULA_OPERATORS,
} from "@/design-system/components/formula-builder/constants/formula.functions";
import type { FormulaBlock } from "@/design-system/components/formula-builder/types/formula.type";
import type {
  FormulaBlockListViewProps,
  FormulaVisualBuilderProps,
} from "@/design-system/components/formula-builder/types/formula-ui.type";
import { getFunctionArgLabels } from "@/design-system/components/formula-builder/utils/formula.ast-utils";
import {
  removeBlockAtPath,
  slotPathEquals,
  updateBlockAtPath,
} from "@/design-system/components/formula-builder/utils/formula.blocks";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import SelectInput from "@/design-system/components/input/select/select";
import type { SelectOption } from "@/design-system/components/input/select/select.type";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import {
  useThemeColorPalette,
  useThemeRadii,
} from "@/design-system/stores/theme-store";
import { isEmptyArray } from "@/shared/utils/data/array";
import { chakra } from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import { PlusIcon, XIcon } from "@phosphor-icons/react";
import { Fragment } from "react";

const cursorBlink = keyframes`
  0%, 45% { opacity: 1; }
  55%, 100% { opacity: 0.15; }
`;

const ChipSelect = (props: {
  modalKey: string;
  ariaLabel: string;
  value: string;
  options: SelectOption[];
  color: string;
  disabled?: boolean;
  onChange: (nextValue: string) => void;
}) => {
  const { modalKey, ariaLabel, value, options, color, disabled, onChange } =
    props;

  return (
    <SelectInput
      modalKey={modalKey}
      aria-label={ariaLabel}
      size={"xs"}
      w={"fit"}
      minW={"fit"}
      h={"auto"}
      minH={"24px"}
      px={1}
      borderWidth={0}
      bg={"transparent"}
      _hover={{ bg: "transparent" }}
      floatingLabel={false}
      clearable={false}
      disabled={disabled}
      value={value}
      options={options}
      contentProps={{ minW: "180px" }}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
      triggerRender={() => (
        <P
          fontFamily={"mono"}
          fontSize={"sm"}
          fontWeight={"semibold"}
          color={color}
          whiteSpace={"nowrap"}
        >
          {value}
        </P>
      )}
    />
  );
};

const OPERATORS_WITHOUT_PARENS = FORMULA_OPERATORS.filter(
  (op) => op.symbol !== "(" && op.symbol !== ")",
);

const inlineControlStyle = {
  bg: "transparent",
  outline: "none",
  fontFamily: "mono",
  fontSize: "sm",
  fontWeight: "semibold",
  cursor: "pointer",
};

const PointerSlot = (props: {
  active: boolean;
  onClick: () => void;
  colorPalette: string;
}) => {
  const { active, onClick, colorPalette } = props;

  return (
    <Box
      role={"button"}
      aria-label={"Set insertion position"}
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onClick();
        }
      }}
      display={"inline-flex"}
      alignItems={"center"}
      justifyContent={"center"}
      h={"28px"}
      minW={active ? "10px" : "8px"}
      cursor={"pointer"}
      rounded={"full"}
      flexShrink={0}
      title={"Click to insert here"}
    >
      <Box
        w={active ? "3px" : "2px"}
        h={active ? "24px" : "14px"}
        rounded={"full"}
        bg={active ? `${colorPalette}.solid` : "transparent"}
        animation={active ? `${cursorBlink} 1s ease-in-out infinite` : undefined}
        transition={"120ms ease"}
        _hover={{ bg: `${colorPalette}.muted` }}
      />
    </Box>
  );
};

const BlockListView = (props: FormulaBlockListViewProps) => {
  const {
    blocks,
    containerPath,
    pointer,
    variables,
    lookupTables,
    readOnly,
    emptyLabel = "Click here, then pick a block from the left",
    onPointerChange,
    onRemoveBlock,
    onUpdateBlock,
  } = props;

  const radii = useThemeRadii();
  const colorPalette = useThemeColorPalette();
  const isContainerFocused = slotPathEquals(pointer.containerPath, containerPath);
  const knownVarKeys = new Set(variables.map((v) => v.key));
  const knownTableIds = new Set(lookupTables.map((t) => t.id));

  return (
    <HStack
      gap={1}
      flexWrap={"wrap"}
      align={"center"}
      minH={"36px"}
      w={"full"}
      onClick={(e) => {
        if (readOnly) return;
        e.stopPropagation();
        onPointerChange({ containerPath, index: blocks.length });
      }}
      cursor={readOnly ? "default" : "text"}
    >
      {isEmptyArray(blocks) && (
        <HStack align={"center"} gap={2} px={1}>
          {!readOnly && isContainerFocused && (
            <Box
              w={"3px"}
              h={"20px"}
              rounded={"full"}
              bg={`${colorPalette}.solid`}
              animation={`${cursorBlink} 1s ease-in-out infinite`}
            />
          )}
          <P
            fontSize={"sm"}
            color={isContainerFocused ? `${colorPalette}.fg` : "fg.subtle"}
          >
            {emptyLabel}
          </P>
        </HStack>
      )}

      {!isEmptyArray(blocks) && !readOnly && (
        <PointerSlot
          active={isContainerFocused && pointer.index === 0}
          colorPalette={colorPalette}
          onClick={() => onPointerChange({ containerPath, index: 0 })}
        />
      )}

      {blocks.map((block, index) => {
        const key = block.id;

        const renderBlockBody = () => {
          // Group ( ... ) container
          if (block.kind === "group") {
            const innerPath = [...containerPath, { blockIndex: index }];
            const isInsideFocused = slotPathEquals(
              pointer.containerPath,
              innerPath,
            );

            return (
              <HStack
                align={"center"}
                gap={1}
                px={2}
                py={1}
                rounded={radii.component}
                bg={isInsideFocused ? "bg.muted" : "purple.subtle"}
                outline={isInsideFocused ? "2px solid" : undefined}
                outlineColor={
                  isInsideFocused ? `${colorPalette}.solid` : undefined
                }
                onClick={(e) => {
                  if (readOnly) return;
                  e.stopPropagation();
                  onPointerChange({
                    containerPath: innerPath,
                    index: block.children.length,
                  });
                }}
              >
                <P
                  fontFamily={"mono"}
                  fontSize={"md"}
                  fontWeight={"bold"}
                  color={"purple.fg"}
                  px={1}
                >
                  {"("}
                </P>

                <Box flex={1} minW={"96px"}>
                  <BlockListView
                    blocks={block.children}
                    containerPath={innerPath}
                    pointer={pointer}
                    variables={variables}
                    lookupTables={lookupTables}
                    readOnly={readOnly}
                    emptyLabel={"empty group"}
                    onPointerChange={onPointerChange}
                    onRemoveBlock={onRemoveBlock}
                    onUpdateBlock={onUpdateBlock}
                  />
                </Box>

                <P
                  fontFamily={"mono"}
                  fontSize={"md"}
                  fontWeight={"bold"}
                  color={"purple.fg"}
                  px={1}
                >
                  {")"}
                </P>

                {!readOnly && (
                  <IconButton
                    aria-label={"Remove group"}
                    variant={"ghost"}
                    colorPalette={"red"}
                    size={"2xs"}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveBlock(containerPath, index);
                    }}
                  >
                    <AppIcon icon={XIcon} />
                  </IconButton>
                )}
              </HStack>
            );
          }

          // Function container with labeled parameter slots
          if (block.kind === "function") {
            const fnDef = FORMULA_FUNCTION_MAP.get(block.name);
            const argLabels = getFunctionArgLabels(block.name);
            const canAddArg =
              !readOnly &&
              fnDef !== undefined &&
              (fnDef.maxArgs === null || block.args.length < fnDef.maxArgs);
            const minArgs = fnDef?.minArgs ?? 1;

            return (
              <VStack
                rounded={radii.component}
                bg={"bg.body"}
                shadow={"xs"}
                overflow={"hidden"}
                onClick={(e) => e.stopPropagation()}
              >
                <HStack
                  justify={"space-between"}
                  align={"center"}
                  gap={2}
                  px={3}
                  py={1.5}
                  bg={"orange.subtle"}
                >
                  <ChipSelect
                    modalKey={`formula-fn-${block.id}`}
                    ariaLabel={"Function"}
                    disabled={readOnly}
                    value={block.name}
                    color={"orange.fg"}
                    options={FORMULA_FUNCTIONS.map((fn) => ({
                      value: fn.name,
                      label: fn.name,
                    }))}
                    onChange={(nextName) => {
                      onUpdateBlock(containerPath, index, (prev) => {
                        if (prev.kind !== "function") return prev;
                        const nextDef = FORMULA_FUNCTION_MAP.get(nextName);
                        const nextMin = Math.max(1, nextDef?.minArgs ?? 1);
                        const nextArgs = prev.args.slice(0, nextMin);
                        while (nextArgs.length < nextMin) {
                          nextArgs.push([]);
                        }
                        return { ...prev, name: nextName, args: nextArgs };
                      });
                    }}
                  />

                  {!readOnly && (
                    <IconButton
                      aria-label={"Remove function"}
                      variant={"ghost"}
                      colorPalette={"red"}
                      size={"2xs"}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveBlock(containerPath, index);
                      }}
                    >
                      <AppIcon icon={XIcon} />
                    </IconButton>
                  )}
                </HStack>

                <VStack p={2} gap={2}>
                  {block.args.map((argBlocks, argIdx) => {
                    const argPath = [
                      ...containerPath,
                      { blockIndex: index, argIndex: argIdx },
                    ];
                    const isArgFocused = slotPathEquals(
                      pointer.containerPath,
                      argPath,
                    );
                    const label = argLabels[argIdx] ?? `arg ${argIdx + 1}`;

                    return (
                      <HStack
                        key={`${block.id}-arg-${argIdx}`}
                        align={"center"}
                        gap={2}
                        flexWrap={"wrap"}
                        px={2}
                        py={1.5}
                        rounded={radii.component}
                        bg={isArgFocused ? "bg.muted" : "bg.subtle"}
                        outline={isArgFocused ? "2px solid" : undefined}
                        outlineColor={
                          isArgFocused ? `${colorPalette}.solid` : undefined
                        }
                        onClick={(e) => {
                          if (readOnly) return;
                          e.stopPropagation();
                          onPointerChange({
                            containerPath: argPath,
                            index: argBlocks.length,
                          });
                        }}
                      >
                        <P
                          fontSize={"sm"}
                          fontFamily={"mono"}
                          color={"fg.muted"}
                          minW={"80px"}
                          px={1}
                        >
                          {`${label}:`}
                        </P>

                        <Box flex={1} minW={"120px"}>
                          <BlockListView
                            blocks={argBlocks}
                            containerPath={argPath}
                            pointer={pointer}
                            variables={variables}
                            lookupTables={lookupTables}
                            readOnly={readOnly}
                            emptyLabel={"click to fill"}
                            onPointerChange={onPointerChange}
                            onRemoveBlock={onRemoveBlock}
                            onUpdateBlock={onUpdateBlock}
                          />
                        </Box>

                        {!readOnly && block.args.length > minArgs && (
                          <IconButton
                            aria-label={"Remove parameter"}
                            variant={"ghost"}
                            colorPalette={"red"}
                            size={"2xs"}
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateBlock(containerPath, index, (prev) =>
                                prev.kind === "function"
                                  ? {
                                      ...prev,
                                      args: prev.args.filter(
                                        (_, i) => i !== argIdx,
                                      ),
                                    }
                                  : prev,
                              );
                            }}
                          >
                            <AppIcon icon={XIcon} />
                          </IconButton>
                        )}
                      </HStack>
                    );
                  })}

                  {canAddArg && (
                    <Button
                      size={"xs"}
                      variant={"ghost"}
                      colorPalette={"orange"}
                      w={"fit"}
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateBlock(containerPath, index, (prev) =>
                          prev.kind === "function"
                            ? { ...prev, args: [...prev.args, []] }
                            : prev,
                        );
                      }}
                    >
                      <AppIcon icon={PlusIcon} />
                      {"Add param"}
                    </Button>
                  )}
                </VStack>
              </VStack>
            );
          }

          // Variable chip
          if (block.kind === "variable") {
            const isUnknown =
              variables.length > 0 && !knownVarKeys.has(block.name);
            return (
              <HStack
                align={"center"}
                gap={1}
                px={2.5}
                py={1}
                rounded={radii.component}
                bg={isUnknown ? "red.subtle" : "blue.subtle"}
                onClick={(e) => e.stopPropagation()}
              >
                <ChipSelect
                  modalKey={`formula-var-${block.id}`}
                  ariaLabel={"Variable"}
                  disabled={readOnly}
                  value={block.name}
                  color={isUnknown ? "fg.error" : "blue.fg"}
                  options={[
                    ...(isUnknown
                      ? [{ value: block.name, label: block.name }]
                      : []),
                    ...variables.map((v) => ({
                      value: v.key,
                      label: `${v.label} (${v.key})`,
                    })),
                  ]}
                  onChange={(nextName) =>
                    onUpdateBlock(containerPath, index, () => ({
                      ...block,
                      name: nextName,
                    }))
                  }
                />

                {!readOnly && (
                  <IconButton
                    aria-label={"Remove variable"}
                    variant={"ghost"}
                    colorPalette={"neutral"}
                    size={"2xs"}
                    onClick={() => onRemoveBlock(containerPath, index)}
                  >
                    <AppIcon icon={XIcon} />
                  </IconButton>
                )}
              </HStack>
            );
          }

          // Operator chip
          if (block.kind === "operator") {
            return (
              <HStack
                align={"center"}
                gap={1}
                px={2.5}
                py={1}
                rounded={radii.component}
                bg={"pink.subtle"}
                onClick={(e) => e.stopPropagation()}
              >
                <ChipSelect
                  modalKey={`formula-op-${block.id}`}
                  ariaLabel={"Operator"}
                  disabled={readOnly}
                  value={block.value}
                  color={"pink.fg"}
                  options={OPERATORS_WITHOUT_PARENS.map((op) => ({
                    value: op.symbol,
                    label: `${op.symbol}  ${op.label}`,
                  }))}
                  onChange={(nextOp) =>
                    onUpdateBlock(containerPath, index, () => ({
                      ...block,
                      value: nextOp,
                    }))
                  }
                />

                {!readOnly && (
                  <IconButton
                    aria-label={"Remove operator"}
                    variant={"ghost"}
                    colorPalette={"neutral"}
                    size={"2xs"}
                    onClick={() => onRemoveBlock(containerPath, index)}
                  >
                    <AppIcon icon={XIcon} />
                  </IconButton>
                )}
              </HStack>
            );
          }

          // Number chip
          if (block.kind === "number") {
            return (
              <HStack
                align={"center"}
                gap={1}
                px={2.5}
                py={1}
                rounded={radii.component}
                bg={"bg.body"}
                shadow={"xs"}
                onClick={(e) => e.stopPropagation()}
              >
                <chakra.input
                  aria-label={"Number"}
                  type={"number"}
                  step={"any"}
                  readOnly={readOnly}
                  value={block.value}
                  onChange={(e) =>
                    onUpdateBlock(containerPath, index, () => ({
                      ...block,
                      value: e.target.value,
                    }))
                  }
                  w={`${Math.max(4, block.value.length + 2)}ch`}
                  maxW={"18ch"}
                  bg={"transparent"}
                  outline={"none"}
                  fontFamily={"mono"}
                  fontSize={"sm"}
                  fontWeight={"semibold"}
                  color={"blue.fg"}
                />

                {!readOnly && (
                  <IconButton
                    aria-label={"Remove number"}
                    variant={"ghost"}
                    colorPalette={"neutral"}
                    size={"2xs"}
                    onClick={() => onRemoveBlock(containerPath, index)}
                  >
                    <AppIcon icon={XIcon} />
                  </IconButton>
                )}
              </HStack>
            );
          }

          // String / lookup table chip
          if (block.kind === "string") {
            const useTableDropdown =
              block.isTable && !isEmptyArray(lookupTables);
            const isUnknownTable =
              useTableDropdown && !knownTableIds.has(block.value);

            return (
              <HStack
                align={"center"}
                gap={1}
                px={2.5}
                py={1}
                rounded={radii.component}
                bg={isUnknownTable ? "red.subtle" : "green.subtle"}
                onClick={(e) => e.stopPropagation()}
              >
                {useTableDropdown && (
                  <ChipSelect
                    modalKey={`formula-table-${block.id}`}
                    ariaLabel={"Lookup table"}
                    disabled={readOnly}
                    value={block.value}
                    color={isUnknownTable ? "fg.error" : "green.fg"}
                    options={[
                      ...(isUnknownTable
                        ? [{ value: block.value, label: block.value }]
                        : []),
                      ...lookupTables.map((t) => ({
                        value: t.id,
                        label: `${t.label} (${t.id})`,
                      })),
                    ]}
                    onChange={(nextTable) =>
                      onUpdateBlock(containerPath, index, () => ({
                        ...block,
                        value: nextTable,
                      }))
                    }
                  />
                )}

                {!useTableDropdown && (
                  <chakra.input
                    aria-label={"Text"}
                    type={"text"}
                    readOnly={readOnly}
                    value={block.value}
                    onChange={(e) =>
                      onUpdateBlock(containerPath, index, () => ({
                        ...block,
                        value: e.target.value,
                      }))
                    }
                    w={`${Math.max(4, block.value.length + 2)}ch`}
                    maxW={"18ch"}
                    bg={"transparent"}
                    outline={"none"}
                    fontFamily={"mono"}
                    fontSize={"sm"}
                    fontWeight={"semibold"}
                    color={"green.fg"}
                  />
                )}

                {!readOnly && (
                  <IconButton
                    aria-label={"Remove text"}
                    variant={"ghost"}
                    colorPalette={"neutral"}
                    size={"2xs"}
                    onClick={() => onRemoveBlock(containerPath, index)}
                  >
                    <AppIcon icon={XIcon} />
                  </IconButton>
                )}
              </HStack>
            );
          }

          // Boolean toggle chip
          return (
            <HStack
              align={"center"}
              gap={1}
              px={2.5}
              py={1}
              rounded={radii.component}
              bg={"purple.subtle"}
              onClick={(e) => e.stopPropagation()}
            >
              <chakra.button
                type={"button"}
                disabled={readOnly}
                onClick={() =>
                  onUpdateBlock(containerPath, index, () => ({
                    ...block,
                    value: !block.value,
                  }))
                }
                color={"purple.fg"}
                {...inlineControlStyle}
              >
                {String(block.value)}
              </chakra.button>

              {!readOnly && (
                <IconButton
                  aria-label={"Remove boolean"}
                  variant={"ghost"}
                  colorPalette={"neutral"}
                  size={"2xs"}
                  onClick={() => onRemoveBlock(containerPath, index)}
                >
                  <AppIcon icon={XIcon} />
                </IconButton>
              )}
            </HStack>
          );
        };

        return (
          <Fragment key={key}>
            {renderBlockBody()}
            {!readOnly && (
              <PointerSlot
                active={isContainerFocused && pointer.index === index + 1}
                colorPalette={colorPalette}
                onClick={() =>
                  onPointerChange({ containerPath, index: index + 1 })
                }
              />
            )}
          </Fragment>
        );
      })}
    </HStack>
  );
};

export const FormulaVisualBuilder = (props: FormulaVisualBuilderProps) => {
  // Props
  const {
    blocks,
    pointer,
    variables,
    lookupTables,
    readOnly = false,
    onPointerChange,
    onBlocksChange,
  } = props;

  // Stores
  const radii = useThemeRadii();
  const colorPalette = useThemeColorPalette();

  // Derived Values
  const isRootFocused = slotPathEquals(pointer.containerPath, []);

  // Handlers
  const handleRemoveBlock = (
    containerPath: FormulaBlockListViewProps["containerPath"],
    index: number,
  ) => {
    const nextBlocks = removeBlockAtPath(blocks, containerPath, index);
    const nextPointer = slotPathEquals(pointer.containerPath, containerPath)
      ? {
          containerPath,
          index: Math.max(
            0,
            pointer.index > index ? pointer.index - 1 : pointer.index,
          ),
        }
      : { containerPath: [], index: nextBlocks.length };
    onBlocksChange(nextBlocks, nextPointer);
  };

  const handleUpdateBlock = (
    containerPath: FormulaBlockListViewProps["containerPath"],
    index: number,
    updater: (block: FormulaBlock) => FormulaBlock,
  ) => {
    const nextBlocks = updateBlockAtPath(blocks, containerPath, index, updater);
    onBlocksChange(nextBlocks);
  };

  return (
    <Box
      w={"full"}
      minH={"148px"}
      p={4}
      rounded={radii.container}
      border={"1px solid"}
      borderColor={isRootFocused ? `${colorPalette}.solid` : "border.muted"}
      bg={"transparent"}
      overflowX={"auto"}
      transition={"border-color 150ms ease"}
    >
      <BlockListView
        blocks={blocks}
        containerPath={[]}
        pointer={pointer}
        variables={variables}
        lookupTables={lookupTables}
        readOnly={readOnly}
        onPointerChange={onPointerChange}
        onRemoveBlock={handleRemoveBlock}
        onUpdateBlock={handleUpdateBlock}
      />
    </Box>
  );
};
