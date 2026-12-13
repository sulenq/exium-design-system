// src/design-system/components/floorplan/utils/floorplan-3d-label.utils.ts

import { FLOORPLAN_3D_COLORS } from "@/design-system/components/floorplan/constants/structure-colors.constants";
import type { FloorRoomLabel2D } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

export const LABEL_SPRITE_ELEVATION_OFFSET = 1.4;

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function buildLabelSprite(
  label: FloorRoomLabel2D,
  isDark: boolean,
  opts?: { opacity?: number; yOffset?: number },
): THREE.Sprite {
  const text = label.text.trim() || "Area";
  const palette = isDark
    ? FLOORPLAN_3D_COLORS.dark
    : FLOORPLAN_3D_COLORS.light;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const dpr = 2;
  const fontPx = 24 * dpr;
  const padX = 16 * dpr;
  const padY = 10 * dpr;

  let textW = text.length * 14 * dpr;
  if (ctx) {
    ctx.font = `600 ${fontPx}px Inter, system-ui, -apple-system, sans-serif`;
    textW = Math.ceil(ctx.measureText(text).width);
  }

  const pillW = Math.max(96 * dpr, textW + padX * 2);
  const pillH = fontPx + padY * 2;
  const borderW = 2 * dpr;

  canvas.width = pillW + borderW * 2;
  canvas.height = pillH + borderW * 2;

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const radius = pillH / 2;
    drawRoundedRectPath(ctx, borderW, borderW, pillW, pillH, radius);
    ctx.fillStyle = palette.labelBg;
    ctx.fill();
    ctx.lineWidth = borderW;
    ctx.strokeStyle = palette.labelBorder;
    ctx.stroke();

    ctx.font = `600 ${fontPx}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = palette.labelText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity: opts?.opacity ?? 1,
    depthTest: false,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  const worldH = 0.62;
  const worldW = (canvas.width / canvas.height) * worldH;
  sprite.scale.set(worldW, worldH, 1);
  sprite.position.set(
    label.x,
    opts?.yOffset ?? LABEL_SPRITE_ELEVATION_OFFSET,
    label.z,
  );
  sprite.renderOrder = 25;
  sprite.userData = { labelId: label.id };
  return sprite;
}

