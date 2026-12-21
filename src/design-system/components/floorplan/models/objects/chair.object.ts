import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import { getTintedFloorplan3DPalette } from "@/design-system/components/floorplan/utils/floorplan.color.utils";
import type {
  ChairMeta,
  DiningChairVariant,
  FloorplanObjectBuildProps,
  ObjectSsotEntry,
} from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

const MIN_CHAIR_WIDTH = 0.3;

export function getDefaultChairWidth(variant: DiningChairVariant): number {
  switch (variant) {
    case "stool":
      return 0.38;
    case "armchair":
      return 0.5;
    case "sofa":
      return 1;
    case "sofa-arm":
      return 1;
    default:
      return 0.45;
  }
}

export function resolveChairMeta(rawMeta?: Record<string, unknown>): ChairMeta {
  const rawVariant = rawMeta?.variant;
  const variant: DiningChairVariant =
    rawVariant === "stool"
      ? "stool"
      : rawVariant === "armchair"
        ? "armchair"
        : rawVariant === "sofa"
          ? "sofa"
          : rawVariant === "sofa-arm"
            ? "sofa-arm"
            : "dining";

  const rawWidth = rawMeta?.width;
  const parsed = typeof rawWidth === "number" ? rawWidth : Number(rawWidth);
  const width =
    Number.isFinite(parsed) && parsed > 0
      ? Math.max(MIN_CHAIR_WIDTH, parsed)
      : getDefaultChairWidth(variant);

  return { variant, width };
}

function addSofaLegs(
  parent: THREE.Group,
  darkMatte: THREE.Material,
  width: number,
  depth: number,
) {
  const legH = 0.14;
  const legGeo = new THREE.CylinderGeometry(0.022, 0.018, legH, 10);
  const legZ = depth / 2 - 0.1;
  const legX = Math.max(0.08, width / 2 - 0.09);

  // Always place corner legs; add intermediate support legs for long sofas
  const segments = Math.max(1, Math.ceil((legX * 2) / 1.4));
  for (let i = 0; i <= segments; i++) {
    const x = -legX + ((legX * 2) / segments) * i;
    for (const z of [-legZ, legZ]) {
      const leg = new THREE.Mesh(legGeo, darkMatte);
      leg.position.set(x, legH / 2, z);
      parent.add(leg);
    }
  }
}

function addRectLegs(
  parent: THREE.Group,
  darkMatte: THREE.Material,
  width: number,
  legZ: number,
  radiusTop: number,
  radiusBottom: number,
  legH: number,
) {
  const legGeo = new THREE.CylinderGeometry(radiusTop, radiusBottom, legH, 10);
  const legX = Math.max(0.1, width / 2 - 0.05);
  const segments = Math.max(1, Math.ceil((legX * 2) / 1.2));
  for (let i = 0; i <= segments; i++) {
    const x = -legX + ((legX * 2) / segments) * i;
    for (const z of [-legZ, legZ]) {
      const leg = new THREE.Mesh(legGeo, darkMatte);
      leg.position.set(x, legH / 2, z);
      parent.add(leg);
    }
  }
}

export function buildChairObject(
  props: FloorplanObjectBuildProps,
  variantOverride?: DiningChairVariant,
  widthOverride?: number,
): THREE.Group {
  const g = new THREE.Group();
  const { darkMatte } = createStandardObjectPalette(props.statusColor);
  const structurePalette = getTintedFloorplan3DPalette(props.isDark);
  const seatMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(structurePalette.wallTop),
    roughness: 0.72,
  });

  const resolved = resolveChairMeta(props.meta);
  const variant = variantOverride ?? resolved.variant;
  const width =
    widthOverride !== undefined
      ? Math.max(MIN_CHAIR_WIDTH, widthOverride)
      : variantOverride !== undefined
        ? getDefaultChairWidth(variantOverride)
        : resolved.width;

  if (variant === "sofa" || variant === "sofa-arm") {
    const hasArms = variant === "sofa-arm";
    // Match depth & back alignment with other chair variants so grid/wall snapping lines up consistently
    const sofaDepth = 0.5;
    const legH = 0.14;
    const baseH = 0.16;
    const cushionH = 0.12;
    const seatTopY = legH + baseH + cushionH;
    const backD = 0.12;
    const backH = 0.42;
    const armW = 0.12;
    const armH = 0.34;
    const innerW = hasArms
      ? Math.max(MIN_CHAIR_WIDTH, width - armW * 2)
      : width;

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(innerW, baseH, sofaDepth),
      seatMat,
    );
    base.position.set(0, legH + baseH / 2, 0);

    const cushionD = sofaDepth - backD;
    const chd = cushionD / 2;
    const chh = cushionH / 2;
    const cr = Math.min(0.055, cushionH * 0.65, cushionD * 0.25);

    // Side profile (shape +X maps to -Z after rotateY(+PI/2), so -chd is the front edge +Z)
    const cushionShape = new THREE.Shape();
    cushionShape.moveTo(chd, -chh); // back bottom (sharp)
    cushionShape.lineTo(chd, chh); // back top (sharp, flush with backrest)
    cushionShape.lineTo(-chd + cr, chh); // top edge forward to curve start
    cushionShape.quadraticCurveTo(-chd, chh, -chd, chh - cr); // rounded front-top (knee/thigh curve)
    cushionShape.lineTo(-chd, -chh); // front bottom (sharp, flush on base)
    cushionShape.closePath();

    const cushionGeo = new THREE.ExtrudeGeometry(cushionShape, {
      depth: innerW,
      bevelEnabled: false,
      curveSegments: 10,
    });
    cushionGeo.translate(0, 0, -innerW / 2);
    cushionGeo.rotateY(Math.PI / 2);

    const cushion = new THREE.Mesh(cushionGeo, seatMat);
    cushion.position.set(0, legH + baseH + cushionH / 2, backD / 2);

    const bhd = backD / 2;
    const bhh = backH / 2;
    const br = Math.min(0.055, backD * 0.65, backH * 0.25);

    // Side profile (shape +X maps to -Z after rotateY(+PI/2), so -bhd is the front edge +Z)
    const backShape = new THREE.Shape();
    backShape.moveTo(bhd, -bhh); // back bottom (sharp)
    backShape.lineTo(bhd, bhh); // back top (sharp)
    backShape.lineTo(-bhd + br, bhh); // top edge forward to curve start
    backShape.quadraticCurveTo(-bhd, bhh, -bhd, bhh - br); // rounded front-top
    backShape.lineTo(-bhd, -bhh); // front bottom (sharp)
    backShape.closePath();

    const backGeo = new THREE.ExtrudeGeometry(backShape, {
      depth: innerW,
      bevelEnabled: false,
      curveSegments: 10,
    });
    backGeo.translate(0, 0, -innerW / 2);
    backGeo.rotateY(Math.PI / 2);

    const back = new THREE.Mesh(backGeo, seatMat);
    back.position.set(
      0,
      seatTopY - cushionH + backH / 2,
      -sofaDepth / 2 + backD / 2,
    );

    g.add(base, cushion, back);

    if (hasArms) {
      const armGeo = new THREE.BoxGeometry(armW, armH, sofaDepth);
      const armOffsetX = innerW / 2 + armW / 2;
      for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(armGeo, seatMat);
        arm.position.set(side * armOffsetX, legH + armH / 2, 0);
        g.add(arm);
      }
      addSofaLegs(g, darkMatte, innerW + armW * 2, sofaDepth);
    } else {
      addSofaLegs(g, darkMatte, innerW, sofaDepth);
    }

    return g;
  }

  if (variant === "stool") {
    const scaleX = width / 0.38;
    const seat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.06, 20),
      seatMat,
    );
    seat.scale.set(scaleX, 1, 1);
    seat.position.y = 0.46;

    const legGeo = new THREE.CylinderGeometry(0.016, 0.02, 0.44, 10);
    const legX = 0.12 * scaleX;
    for (const [x, z] of [
      [-legX, -0.12],
      [legX, -0.12],
      [-legX, 0.12],
      [legX, 0.12],
    ]) {
      const leg = new THREE.Mesh(legGeo, darkMatte);
      leg.position.set(x, 0.22, z);
      g.add(leg);
    }

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.012, 8, 20),
      darkMatte,
    );
    ring.scale.set(scaleX, 1, 1);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.16;

    g.add(seat, ring);
    return g;
  }

  if (variant === "armchair") {
    // Minimalist wrap-around cafe armchair: continuous curved U-backrest/armrests,
    // front posts rising straight to arm ends, angled rear legs joining the back rail,
    // under-seat apron frame, and a contrasting padded seat cushion.
    const hw = Math.max(0.24, width / 2);
    const bandThickness = 0.042;
    const bandHeight = 0.082;
    const seatY = 0.45;
    const railY = 0.405;
    const frontZ = 0.19;
    const backCurveZ = -0.21;
    const armFrontY = 0.645;
    const backTopY = 0.735;

    // 1. Continuous curved U-shaped backrest + armrest band (ExtrudeGeometry ribbon)
    const outerShape = new THREE.Shape();
    const arcRadiusX = hw;
    const arcRadiusZ = Math.min(0.22, hw * 0.85);
    const arcStartZ = backCurveZ + arcRadiusZ; // where straight arms begin curving into back arc

    // Trace outer contour counter-clockwise in XY (X = X, Y = Z after rotateX(PI/2))
    outerShape.moveTo(-hw, frontZ);
    outerShape.lineTo(-hw, arcStartZ);
    // Smooth elliptical back arc from left (-hw) through back (-backCurveZ) to right (+hw)
    const segs = 18;
    for (let i = 1; i <= segs; i++) {
      const a = Math.PI + (Math.PI * i) / segs; // PI -> 2*PI (sin negative -> backCurveZ)
      const px = Math.cos(a) * arcRadiusX;
      const pz = arcStartZ + Math.sin(a) * arcRadiusZ;
      outerShape.lineTo(px, pz);
    }
    outerShape.lineTo(hw, frontZ);

    // Inner return contour (offset inward by bandThickness)
    const ihw = hw - bandThickness;
    const iArcRx = Math.max(0.1, arcRadiusX - bandThickness);
    const iArcRz = Math.max(0.08, arcRadiusZ - bandThickness);
    outerShape.lineTo(ihw, frontZ);
    outerShape.lineTo(ihw, arcStartZ);
    for (let i = segs; i >= 0; i--) {
      const a = Math.PI + (Math.PI * i) / segs;
      const px = Math.cos(a) * iArcRx;
      const pz = arcStartZ + Math.sin(a) * iArcRz;
      outerShape.lineTo(px, pz);
    }
    outerShape.lineTo(-ihw, frontZ);
    outerShape.closePath();

    const bandGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: bandHeight,
      bevelEnabled: false,
      curveSegments: 16,
    });
    bandGeo.rotateX(Math.PI / 2);
    bandGeo.translate(0, bandHeight / 2, 0);

    // Slight forward downward slope from backrest (backTopY) to armrest front (armFrontY)
    const bandMidY = (backTopY + armFrontY) / 2;
    const bandSlope = Math.atan2(backTopY - armFrontY, frontZ - backCurveZ);
    const band = new THREE.Mesh(bandGeo, seatMat);
    band.position.set(0, bandMidY, 0);
    band.rotation.x = bandSlope;
    g.add(band);

    // Helper to build a tapered rectangular leg between two 3D points
    const addSquareLeg = (
      xTop: number,
      yTop: number,
      zTop: number,
      xBot: number,
      yBot: number,
      zBot: number,
      sizeTop: number,
      sizeBot: number,
    ) => {
      const pTop = new THREE.Vector3(xTop, yTop, zTop);
      const pBot = new THREE.Vector3(xBot, yBot, zBot);
      const dir = new THREE.Vector3().subVectors(pTop, pBot);
      const len = dir.length();
      const legGeo = new THREE.BoxGeometry(sizeTop, len, sizeTop);
      // Taper bottom vertices cleanly
      const pos = legGeo.attributes.position;
      const ratio = sizeBot / sizeTop;
      for (let i = 0; i < pos.count; i++) {
        if (pos.getY(i) < 0) {
          pos.setX(i, pos.getX(i) * ratio);
          pos.setZ(i, pos.getZ(i) * ratio);
        }
      }
      legGeo.computeVertexNormals();
      const mesh = new THREE.Mesh(legGeo, darkMatte);
      mesh.position.copy(pBot).add(pTop).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dir.normalize(),
      );
      g.add(mesh);
    };

    // 2. Front legs rise continuously to the front tips of the armrests
    const postX = hw - bandThickness / 2;
    for (const side of [-1, 1]) {
      // Front leg (gentle forward flare at floor)
      addSquareLeg(
        side * postX,
        armFrontY + 0.015,
        frontZ - 0.02,
        side * (postX + 0.015),
        0,
        frontZ + 0.025,
        0.042,
        0.032,
      );

      // Rear leg (angled clearly backward from under the back curve to floor)
      addSquareLeg(
        side * (postX - 0.015),
        backTopY - 0.04,
        backCurveZ + 0.08,
        side * (postX + 0.01),
        0,
        backCurveZ - 0.06,
        0.044,
        0.032,
      );
    }

    // 3. Under-seat apron rails connecting the 4 legs
    const railThickness = 0.032;
    const railHeight = 0.04;
    const railSpanX = Math.max(0.16, postX * 2);
    const frontRail = new THREE.Mesh(
      new THREE.BoxGeometry(railSpanX, railHeight, railThickness),
      darkMatte,
    );
    frontRail.position.set(0, railY, frontZ - 0.01);

    const backRail = new THREE.Mesh(
      new THREE.BoxGeometry(railSpanX - 0.03, railHeight, railThickness),
      darkMatte,
    );
    backRail.position.set(0, railY, backCurveZ + 0.04);

    const sideRailLen = frontZ - backCurveZ - 0.04;
    const sideRailGeo = new THREE.BoxGeometry(
      railThickness,
      railHeight,
      sideRailLen,
    );
    for (const side of [-1, 1]) {
      const sideRail = new THREE.Mesh(sideRailGeo, darkMatte);
      sideRail.position.set(
        side * (postX - 0.005),
        railY,
        (frontZ + backCurveZ + 0.03) / 2,
      );
      g.add(sideRail);
    }
    g.add(frontRail, backRail);

    // 4. Padded seat cushion resting on top of the frame
    const cushionW = Math.max(0.24, hw * 2 - bandThickness * 1.4);
    const cushionD = frontZ - backCurveZ - 0.05;
    const cushionH = 0.052;
    const shw = cushionW / 2;
    const shd = cushionD / 2;
    const sr = Math.min(0.035, shw * 0.2, shd * 0.2);

    const seatShape = new THREE.Shape();
    seatShape.moveTo(-shw + sr, -shd);
    seatShape.lineTo(shw - sr, -shd);
    seatShape.quadraticCurveTo(shw, -shd, shw, -shd + sr);
    seatShape.lineTo(shw, shd - sr);
    seatShape.quadraticCurveTo(shw, shd, shw - sr, shd);
    seatShape.lineTo(-shw + sr, shd);
    seatShape.quadraticCurveTo(-shw, shd, -shw, shd - sr);
    seatShape.lineTo(-shw, -shd + sr);
    seatShape.quadraticCurveTo(-shw, -shd, -shw + sr, -shd);

    const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
      depth: cushionH,
      bevelEnabled: false,
      curveSegments: 8,
    });
    seatGeo.rotateX(Math.PI / 2);
    seatGeo.translate(0, cushionH / 2, 0);

    const seat = new THREE.Mesh(seatGeo, seatMat);
    seat.position.set(0, seatY, (frontZ + backCurveZ + 0.03) / 2);
    g.add(seat);

    return g;
  }

  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.07, 0.44),
    seatMat,
  );
  seat.position.y = 0.46;

  const back = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.48, 0.065),
    seatMat,
  );
  back.position.set(0, 0.73, -0.19);

  addRectLegs(g, darkMatte, width, 0.16, 0.018, 0.022, 0.44);

  g.add(seat, back);
  return g;
}

export const chairObject: ObjectSsotEntry = {
  label: "Kursi",
  category: "dining",
  mountSurface: "floor",
  shape: "square",
  color: "#9A6238",
  defaultSize: { width: 0.44, height: 0.95, depth: 0.44 },
  buildModel: buildChairObject,
};
