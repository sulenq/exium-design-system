// src/design-system/components/formula-builder/utils/formula.blocks.ts

import { FORMULA_FUNCTION_MAP } from "@/design-system/components/formula-builder/constants/formula.functions";
import type {
  FormulaBlock,
  FormulaPointer,
  FormulaSlotStep,
} from "@/design-system/components/formula-builder/types/formula.type";
import { tokenizeFormula } from "@/design-system/components/formula-builder/utils/formula.tokenizer";

let blockIdCounter = 0;

export function nextBlockId(): string {
  blockIdCounter += 1;
  return `fb-${blockIdCounter}`;
}

export function getFunctionArgCount(fnName: string): number {
  const def = FORMULA_FUNCTION_MAP.get(fnName.toUpperCase());
  if (!def) return 1;
  return Math.max(1, def.minArgs);
}

export function createFunctionBlock(
  fnName: string,
  firstTableId?: string,
): FormulaBlock {
  const upper = fnName.toUpperCase();
  const argCount = getFunctionArgCount(upper);
  const args: FormulaBlock[][] = Array.from({ length: argCount }, () => []);

  if (
    (upper === "LOOKUP_TABLE" || upper === "BRACKET_PROGRESSIVE") &&
    firstTableId
  ) {
    args[0] = [
      { id: nextBlockId(), kind: "string", value: firstTableId, isTable: true },
    ];
  }

  return {
    id: nextBlockId(),
    kind: "function",
    name: upper,
    args,
  };
}

export function createGroupBlock(): FormulaBlock {
  return {
    id: nextBlockId(),
    kind: "group",
    children: [],
  };
}

/**
 * Parses a raw formula expression into nested visual FormulaBlocks.
 * Parentheses become `group` containers and function calls become
 * `function` containers with separate argument slot arrays.
 */
export function formulaToBlocks(expression: string): FormulaBlock[] {
  const { tokens } = tokenizeFormula(expression);
  if (tokens.length === 0) return [];

  let cursor = 0;

  const parseSequence = (stopAt: Set<string>): FormulaBlock[] => {
    const blocks: FormulaBlock[] = [];

    while (cursor < tokens.length) {
      const token = tokens[cursor];

      if (stopAt.has(token.value) && (token.kind === "paren" || token.kind === "comma")) {
        break;
      }

      if (token.kind === "function") {
        const fnName = token.value.toUpperCase();
        cursor += 1;
        const args: FormulaBlock[][] = [];

        if (cursor < tokens.length && tokens[cursor].kind === "paren" && tokens[cursor].value === "(") {
          cursor += 1;

          while (cursor < tokens.length) {
            if (tokens[cursor].kind === "paren" && tokens[cursor].value === ")") {
              cursor += 1;
              break;
            }
            const argBlocks = parseSequence(new Set([",", ")"]));
            args.push(argBlocks);
            if (cursor < tokens.length && tokens[cursor].kind === "comma") {
              cursor += 1;
              continue;
            }
            if (cursor < tokens.length && tokens[cursor].kind === "paren" && tokens[cursor].value === ")") {
              cursor += 1;
              break;
            }
          }
        }

        const minArgs = getFunctionArgCount(fnName);
        while (args.length < minArgs) {
          args.push([]);
        }

        if (fnName === "LOOKUP_TABLE" || fnName === "BRACKET_PROGRESSIVE") {
          const firstBlock = args[0]?.[0];
          if (firstBlock && firstBlock.kind === "string") {
            firstBlock.isTable = true;
          }
        }

        blocks.push({
          id: nextBlockId(),
          kind: "function",
          name: fnName,
          args,
        });
        continue;
      }

      if (token.kind === "paren" && token.value === "(") {
        cursor += 1;
        const children = parseSequence(new Set([")"]));
        if (cursor < tokens.length && tokens[cursor].kind === "paren" && tokens[cursor].value === ")") {
          cursor += 1;
        }
        blocks.push({
          id: nextBlockId(),
          kind: "group",
          children,
        });
        continue;
      }

      if (token.kind === "identifier") {
        blocks.push({ id: nextBlockId(), kind: "variable", name: token.value });
        cursor += 1;
        continue;
      }

      if (token.kind === "number") {
        blocks.push({ id: nextBlockId(), kind: "number", value: token.value });
        cursor += 1;
        continue;
      }

      if (token.kind === "string") {
        blocks.push({ id: nextBlockId(), kind: "string", value: token.value });
        cursor += 1;
        continue;
      }

      if (token.kind === "boolean") {
        blocks.push({
          id: nextBlockId(),
          kind: "boolean",
          value: token.value.toUpperCase() === "TRUE",
        });
        cursor += 1;
        continue;
      }

      if (token.kind === "operator") {
        blocks.push({ id: nextBlockId(), kind: "operator", value: token.value });
        cursor += 1;
        continue;
      }

      cursor += 1;
    }

    return blocks;
  };

  return parseSequence(new Set());
}

/**
 * Serializes nested visual FormulaBlocks back into a readable formula string.
 */
export function blocksToFormula(blocks: FormulaBlock[]): string {
  const parts: string[] = [];

  for (const block of blocks) {
    switch (block.kind) {
      case "variable":
        parts.push(block.name);
        break;
      case "number":
        parts.push(block.value === "" ? "0" : block.value);
        break;
      case "string":
        parts.push(`"${block.value.replace(/"/g, '\\"')}"`);
        break;
      case "boolean":
        parts.push(String(block.value));
        break;
      case "operator":
        parts.push(block.value);
        break;
      case "group":
        parts.push(`(${blocksToFormula(block.children)})`);
        break;
      case "function": {
        const argStrings = block.args.map((arg) => blocksToFormula(arg));
        parts.push(`${block.name}(${argStrings.join(", ")})`);
        break;
      }
    }
  }

  return parts.join(" ");
}

export function slotPathEquals(
  a: FormulaSlotStep[],
  b: FormulaSlotStep[],
): boolean {
  if (a.length !== b.length) return false;
  return a.every(
    (step, i) =>
      step.blockIndex === b[i].blockIndex && step.argIndex === b[i].argIndex,
  );
}

function updateContainerAtPath(
  blocks: FormulaBlock[],
  path: FormulaSlotStep[],
  updater: (container: FormulaBlock[]) => FormulaBlock[],
): FormulaBlock[] {
  if (path.length === 0) {
    return updater(blocks);
  }

  const [head, ...rest] = path;
  return blocks.map((block, idx) => {
    if (idx !== head.blockIndex) return block;

    if (block.kind === "group") {
      return {
        ...block,
        children: updateContainerAtPath(block.children, rest, updater),
      };
    }

    if (block.kind === "function" && head.argIndex !== undefined) {
      return {
        ...block,
        args: block.args.map((arg, argIdx) =>
          argIdx === head.argIndex
            ? updateContainerAtPath(arg, rest, updater)
            : arg,
        ),
      };
    }

    return block;
  });
}

export function getContainerAtPath(
  blocks: FormulaBlock[],
  path: FormulaSlotStep[],
): FormulaBlock[] | null {
  let current: FormulaBlock[] = blocks;
  for (const step of path) {
    const target = current[step.blockIndex];
    if (!target) return null;
    if (target.kind === "group") {
      current = target.children;
    } else if (target.kind === "function" && step.argIndex !== undefined) {
      const nextArg = target.args[step.argIndex];
      if (!nextArg) return null;
      current = nextArg;
    } else {
      return null;
    }
  }
  return current;
}

/**
 * Inserts a block at the active pointer.
 * - For `group`, automatically moves the pointer INSIDE the new group.
 * - For `function`, automatically moves the pointer into the first empty slot
 *   (or slot 0 if all slots have values).
 * - Otherwise advances the pointer right after the inserted block.
 */
export function insertBlockAtPointer(
  blocks: FormulaBlock[],
  pointer: FormulaPointer,
  newBlock: FormulaBlock,
): { blocks: FormulaBlock[]; pointer: FormulaPointer } {
  const safeContainer = getContainerAtPath(blocks, pointer.containerPath);
  const effectivePath = safeContainer ? pointer.containerPath : [];
  const effectiveLength = safeContainer ? safeContainer.length : blocks.length;
  const clampedIndex = Math.max(0, Math.min(pointer.index, effectiveLength));

  const nextBlocks = updateContainerAtPath(blocks, effectivePath, (list) => [
    ...list.slice(0, clampedIndex),
    newBlock,
    ...list.slice(clampedIndex),
  ]);

  if (newBlock.kind === "group") {
    return {
      blocks: nextBlocks,
      pointer: {
        containerPath: [...effectivePath, { blockIndex: clampedIndex }],
        index: 0,
      },
    };
  }

  if (newBlock.kind === "function") {
    const firstEmptyArg = newBlock.args.findIndex((arg) => arg.length === 0);
    const targetArgIdx = firstEmptyArg === -1 ? 0 : firstEmptyArg;
    return {
      blocks: nextBlocks,
      pointer: {
        containerPath: [
          ...effectivePath,
          { blockIndex: clampedIndex, argIndex: targetArgIdx },
        ],
        index: newBlock.args[targetArgIdx]?.length ?? 0,
      },
    };
  }

  return {
    blocks: nextBlocks,
    pointer: {
      containerPath: effectivePath,
      index: clampedIndex + 1,
    },
  };
}

export function removeBlockAtPath(
  blocks: FormulaBlock[],
  containerPath: FormulaSlotStep[],
  index: number,
): FormulaBlock[] {
  return updateContainerAtPath(blocks, containerPath, (list) =>
    list.filter((_, idx) => idx !== index),
  );
}

export function updateBlockAtPath(
  blocks: FormulaBlock[],
  containerPath: FormulaSlotStep[],
  index: number,
  updater: (block: FormulaBlock) => FormulaBlock,
): FormulaBlock[] {
  return updateContainerAtPath(blocks, containerPath, (list) =>
    list.map((item, idx) => (idx === index ? updater(item) : item)),
  );
}

