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
  const fontPx = 15 * dpr;
  const padX = 12 * dpr;
  const padY = 6 * dpr;

  let textW = text.length * 8.5 * dpr;
  if (ctx) {
    ctx.font = `600 ${fontPx}px Inter, system-ui, -apple-system, sans-serif`;
    textW = Math.ceil(ctx.measureText(text).width);
  }

  const pillW = Math.max(54 * dpr, textW + padX * 2);
  const pillH = fontPx + padY * 2;
  const borderW = 1 * dpr;
  const shadowPad = 3 * dpr;

  canvas.width = pillW + (borderW + shadowPad) * 2;
  canvas.height = pillH + (borderW + shadowPad) * 2;

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const radius = pillH / 2;
    const ox = borderW + shadowPad;
    const oy = borderW + shadowPad;

    ctx.save();
    ctx.shadowColor = isDark
      ? "rgba(0, 0, 0, 0.45)"
      : "rgba(15, 23, 42, 0.22)";
    ctx.shadowBlur = 3 * dpr;
    ctx.shadowOffsetY = 1.5 * dpr;
    drawRoundedRectPath(ctx, ox, oy, pillW, pillH, radius);
    ctx.fillStyle = palette.labelBg;
    ctx.fill();
    ctx.restore();

    drawRoundedRectPath(ctx, ox, oy, pillW, pillH, radius);
    ctx.lineWidth = borderW;
    ctx.strokeStyle = palette.labelBorder;
    ctx.stroke();

    ctx.font = `600 ${fontPx}px Inter, system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = palette.labelText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 0.5 * dpr);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity: opts?.opacity ?? 1,
    sizeAttenuation: false,
    toneMapped: false,
    depthTest: false,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  const worldH = 0.056;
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

