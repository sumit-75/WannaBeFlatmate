"use client";

import * as React from "react";

const ATLAS_CHARS = " .:-=+*#%@│─┌┐└┘├┤┬┴┼╔╗╚╝║═/\\^░▒▓[]";
const CELL_WIDTH = 9;
const FRAME_INTERVAL_MS = 100;
const MOBILE_FRAME_INTERVAL_MS = 280;
const SCROLL_RESUME_DELAY_MS = 160;
const ALPHA_BUCKETS = [0.2, 0.45, 0.72, 1] as const;

function quantizeAlphaBucket(fade: number): 0 | 1 | 2 | 3 {
  if (fade < 0.33) return 0;
  if (fade < 0.59) return 1;
  if (fade < 0.86) return 2;
  return 3;
}

const SHADE_COLORS = [
  "rgba(0, 0, 255, 0.14)",
  "rgba(0, 0, 255, 0.26)",
  "rgba(0, 0, 255, 0.44)",
  "rgba(0, 0, 255, 0.72)",
] as const;

const CHAR_INDEX = new Map<string, number>();
for (let i = 0; i < ATLAS_CHARS.length; i++) {
  CHAR_INDEX.set(ATLAS_CHARS[i]!, i);
}

function glyphOf(ch: string): number {
  return CHAR_INDEX.get(ch) ?? 1;
}

type RoofStyle =
  | "flat-antenna"
  | "stepped-spire"
  | "gabled"
  | "cantilever-deck"
  | "water-tank";

type FacadeStyle =
  | "distant-haze"
  | "curtain-glass"
  | "grid-apartments"
  | "ribbed-deco";

interface BuildingSpec {
  centerRatio: number;
  widthCols: number;
  heightRatio: number;
  layer: 1 | 2 | 3; // 1 = distant, 2 = midground, 3 = foreground
  roof: RoofStyle;
  facade: FacadeStyle;
  seedOffset: number;
  minColsRequired?: number;
}

const BANGALORE_SKYLINE: readonly BuildingSpec[] = [
  // Layer 1: Dense distant horizon skyline spanning edge-to-edge (25 buildings)
  ...[
    [0.01, 7, 0.34, "water-tank"],
    [0.05, 9, 0.44, "stepped-spire"],
    [0.09, 7, 0.38, "flat-antenna"],
    [0.13, 9, 0.46, "water-tank"],
    [0.17, 7, 0.4, "flat-antenna"],
    [0.21, 9, 0.43, "stepped-spire"],
    [0.25, 7, 0.36, "water-tank"],
    [0.29, 9, 0.39, "flat-antenna"],
    [0.33, 7, 0.33, "water-tank"],
    [0.37, 8, 0.3, "flat-antenna"],
    [0.41, 7, 0.27, "water-tank"],
    [0.45, 9, 0.25, "stepped-spire"],
    [0.5, 7, 0.22, "flat-antenna"],
    [0.54, 9, 0.26, "water-tank"],
    [0.58, 7, 0.28, "flat-antenna"],
    [0.62, 8, 0.31, "stepped-spire"],
    [0.66, 7, 0.35, "water-tank"],
    [0.7, 9, 0.4, "flat-antenna"],
    [0.74, 7, 0.37, "water-tank"],
    [0.78, 9, 0.45, "stepped-spire"],
    [0.82, 7, 0.39, "flat-antenna"],
    [0.86, 9, 0.47, "water-tank"],
    [0.9, 7, 0.41, "flat-antenna"],
    [0.94, 9, 0.45, "stepped-spire"],
    [0.98, 7, 0.35, "water-tank"],
  ].map(
    ([centerRatio, widthCols, heightRatio, roof], i): BuildingSpec => ({
      centerRatio: centerRatio as number,
      widthCols: widthCols as number,
      heightRatio: heightRatio as number,
      layer: 1,
      roof: roof as RoofStyle,
      facade: "distant-haze",
      seedOffset: 7 + i * 7,
      minColsRequired:
        (centerRatio as number) > 0.3 && (centerRatio as number) < 0.7 ? 72 : 0,
    })
  ),

  // Layer 2: Midground apartment blocks & glass offices (19 buildings)
  ...[
    [0.02, 7, 0.28, "water-tank", "grid-apartments", 64],
    [0.07, 9, 0.36, "gabled", "grid-apartments", 0],
    [0.12, 7, 0.32, "flat-antenna", "curtain-glass", 76],
    [0.17, 9, 0.39, "gabled", "grid-apartments", 0],
    [0.23, 7, 0.31, "flat-antenna", "curtain-glass", 64],
    [0.28, 9, 0.35, "water-tank", "grid-apartments", 80],
    [0.34, 7, 0.27, "gabled", "grid-apartments", 88],
    [0.39, 7, 0.23, "flat-antenna", "curtain-glass", 104],
    [0.45, 7, 0.2, "water-tank", "grid-apartments", 112],
    [0.51, 9, 0.19, "flat-antenna", "curtain-glass", 120],
    [0.56, 7, 0.21, "gabled", "grid-apartments", 112],
    [0.62, 7, 0.24, "flat-antenna", "curtain-glass", 104],
    [0.67, 7, 0.28, "water-tank", "grid-apartments", 88],
    [0.72, 9, 0.35, "gabled", "grid-apartments", 80],
    [0.77, 7, 0.33, "flat-antenna", "curtain-glass", 64],
    [0.83, 9, 0.38, "water-tank", "grid-apartments", 0],
    [0.88, 7, 0.31, "flat-antenna", "curtain-glass", 76],
    [0.93, 9, 0.36, "gabled", "grid-apartments", 0],
    [0.98, 7, 0.29, "water-tank", "grid-apartments", 64],
  ].map(
    ([centerRatio, widthCols, heightRatio, roof, facade, minCols], i): BuildingSpec => ({
      centerRatio: centerRatio as number,
      widthCols: widthCols as number,
      heightRatio: heightRatio as number,
      layer: 2,
      roof: roof as RoofStyle,
      facade: facade as FacadeStyle,
      seedOffset: 201 + i * 11,
      ...(minCols ? { minColsRequired: minCols as number } : {}),
    })
  ),

  // Layer 3: Compact foreground skyline & landmark towers (12 buildings)
  ...[
    [0.03, 7, 0.34, "water-tank", "grid-apartments", 88],
    [0.09, 9, 0.44, "gabled", "grid-apartments", 68],
    [0.15, 11, 0.5, "stepped-spire", "ribbed-deco", 0],
    [0.21, 7, 0.34, "flat-antenna", "curtain-glass", 96],
    [0.29, 9, 0.28, "water-tank", "grid-apartments", 104],
    [0.42, 7, 0.2, "flat-antenna", "curtain-glass", 124],
    [0.58, 7, 0.2, "gabled", "grid-apartments", 124],
    [0.71, 9, 0.29, "flat-antenna", "curtain-glass", 104],
    [0.79, 7, 0.35, "gabled", "grid-apartments", 96],
    [0.85, 11, 0.52, "cantilever-deck", "curtain-glass", 0],
    [0.91, 9, 0.43, "stepped-spire", "ribbed-deco", 68],
    [0.97, 7, 0.35, "water-tank", "grid-apartments", 88],
  ].map(
    ([centerRatio, widthCols, heightRatio, roof, facade, minCols], i): BuildingSpec => ({
      centerRatio: centerRatio as number,
      widthCols: widthCols as number,
      heightRatio: heightRatio as number,
      layer: 3,
      roof: roof as RoofStyle,
      facade: facade as FacadeStyle,
      seedOffset: 421 + i * 13,
      ...(minCols ? { minColsRequired: minCols as number } : {}),
    })
  ),
] as const;

type CellKind = "sky" | "wave" | "foliage" | "frame" | "wall" | "window" | "beacon";

interface GridCell {
  x: number;
  y: number;
  nx: number;
  ny: number;
  baseGlyph: number;
  baseShade: number;
  alphaBucket: 0 | 1 | 2 | 3;
  phase: number;
  kind: CellKind;
}

function hash2D(x: number, y: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function createGlyphAtlas(
  fontFamily: string,
  cellW: number,
  cellH: number,
  dpr: number
): HTMLCanvasElement {
  const atlas = document.createElement("canvas");
  atlas.width = Math.ceil(ATLAS_CHARS.length * cellW * dpr);
  atlas.height = Math.ceil(SHADE_COLORS.length * cellH * dpr);

  const actx = atlas.getContext("2d");
  if (!actx) {
    return atlas;
  }

  actx.setTransform(dpr, 0, 0, dpr, 0, 0);
  actx.font = `12.5px ${fontFamily || "monospace"}`;
  actx.textAlign = "center";
  actx.textBaseline = "middle";

  for (let shadeIdx = 0; shadeIdx < SHADE_COLORS.length; shadeIdx++) {
    actx.fillStyle = SHADE_COLORS[shadeIdx]!;
    const centerY = shadeIdx * cellH + cellH * 0.5;
    for (let glyphIdx = 1; glyphIdx < ATLAS_CHARS.length; glyphIdx++) {
      const char = ATLAS_CHARS[glyphIdx];
      if (char) {
        actx.fillText(char, glyphIdx * cellW + cellW * 0.5, centerY);
      }
    }
  }

  return atlas;
}

export function AsciiHeroBackground({
  variant = "hero",
}: {
  variant?: "hero" | "footer";
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const staticCanvasRef = React.useRef<HTMLCanvasElement>(null);
  const animCanvasRef = React.useRef<HTMLCanvasElement>(null);
  const spotlightRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    const staticCanvas = staticCanvasRef.current;
    const animCanvas = animCanvasRef.current;
    const spotlightEl = spotlightRef.current;
    if (!container || !staticCanvas || !animCanvas) {
      return;
    }

    const staticCtx = staticCanvas.getContext("2d");
    const animCtx = animCanvas.getContext("2d");
    if (!staticCtx || !animCtx) {
      return;
    }

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const finePointerQuery = window.matchMedia("(hover: hover)");
    const mobileViewportQuery = window.matchMedia(
      "(max-width: 640px), (pointer: coarse)"
    );

    const cellHeight = variant === "footer" ? 14 : 15;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let atlas: HTMLCanvasElement | null = null;
    let animCells: GridCell[] = [];
    let rafId = 0;
    let lastDrawTime = 0;
    let isVisible = true;
    let isDocumentHidden = document.hidden;
    let isScrolling = false;
    let isOverlayOpen =
      document.body.hasAttribute("data-scroll-locked") ||
      document.body.style.pointerEvents === "none";
    let scrollTimerId: ReturnType<typeof setTimeout> | null = null;
    let isDisposed = false;

    const rebuildGrid = () => {
      if (width <= 0 || height <= 0) {
        return;
      }

      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelW = Math.floor(width * dpr);
      const pixelH = Math.floor(height * dpr);
      staticCanvas.width = pixelW;
      staticCanvas.height = pixelH;
      animCanvas.width = pixelW;
      animCanvas.height = pixelH;
      staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      animCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const computedFont = getComputedStyle(staticCanvas).fontFamily;
      atlas = createGlyphAtlas(computedFont, CELL_WIDTH, cellHeight, dpr);

      const cols = Math.ceil(width / CELL_WIDTH);
      const rows = Math.ceil(height / cellHeight);
      const total = cols * rows;

      const glyphBuf = new Int16Array(total);
      const shadeBuf = new Uint8Array(total);
      const kindBuf: CellKind[] = new Array<CellKind>(total).fill("sky");

      const setCell = (
        c: number,
        r: number,
        ch: string,
        shade: number,
        kind: CellKind
      ) => {
        if (c < 0 || c >= cols || r < 0 || r >= rows) {
          return;
        }
        const idx = r * cols + c;
        glyphBuf[idx] = glyphOf(ch);
        shadeBuf[idx] = Math.max(0, Math.min(3, shade));
        kindBuf[idx] = kind;
      };

      // Pass 1: Atmospheric sky dust and subtle lower horizon wave contours
      for (let r = 0; r < rows; r++) {
        const ny = r / Math.max(rows - 1, 1);
        for (let c = 0; c < cols; c++) {
          const nx = c / Math.max(cols - 1, 1);
          const ridgeWave =
            0.56 +
            0.07 * Math.sin(nx * 6.2 + 0.4) +
            0.04 * Math.cos(nx * 13.8 - 1.1);
          const horizonWave =
            0.8 +
            0.05 * Math.sin(nx * 4.8 - 0.8) +
            0.03 * Math.sin(nx * 11.5 + 0.5);

          if (ny > horizonWave) {
            const band = Math.sin(nx * 24 + ny * 28) * 0.5 + 0.5;
            const ch = band > 0.65 ? "=" : band > 0.35 ? "-" : ":";
            setCell(c, r, ch, 1, "wave");
          } else if (ny > ridgeWave) {
            if (Math.abs(ny - ridgeWave) < 0.02) {
              setCell(c, r, "~", 2, "wave");
            } else if ((c + r) % 3 === 0) {
              setCell(c, r, ".", 0, "wave");
            }
          } else {
            const seed = hash2D(c, r);
            if (seed > 0.9) {
              setCell(c, r, seed > 0.97 ? "+" : ".", 0, "sky");
            }
          }
        }
      }

      // Pass 2: Layered Bangalore skyline buildings (distant -> midground -> foreground)
      const scaleW = cols < 64 ? 0.8 : cols < 96 ? 0.9 : 1;
      const heightFactor = variant === "footer" ? 0.84 : 1;

      const sortedSpecs = [...BANGALORE_SKYLINE].sort(
        (a, b) => a.layer - b.layer
      );

      for (const spec of sortedSpecs) {
        if (spec.minColsRequired && cols < spec.minColsRequired) {
          continue;
        }

        let bWidth = Math.max(5, Math.round(spec.widthCols * scaleW));
        if (bWidth % 2 === 0) {
          bWidth += 1; // Odd width keeps symmetric spires & window bays crisp
        }

        const maxRowsAllowed = Math.max(4, rows - 2);
        const rawHeight = Math.round(rows * spec.heightRatio * heightFactor);
        const bHeight = Math.max(4, Math.min(maxRowsAllowed, rawHeight));
        const baseRow = rows - 1;
        const topRow = Math.max(1, baseRow - bHeight + 1);
        const centerCol = Math.round(spec.centerRatio * (cols - 1));
        const leftCol = centerCol - Math.floor(bWidth / 2);
        const rightCol = leftCol + bWidth - 1;

        const baseShade = spec.layer === 1 ? 0 : spec.layer === 2 ? 1 : 2;
        const frameShade = spec.layer === 1 ? 0 : spec.layer === 2 ? 2 : 3;

        const fillRect = (
          c1: number,
          r1: number,
          c2: number,
          r2: number,
          kind: CellKind = "wall"
        ) => {
          for (let r = r1; r <= r2; r++) {
            for (let c = c1; c <= c2; c++) {
              const isSide = c === c1 || c === c2;
              const isTop = r === r1;
              if (isTop && c === c1) {
                setCell(
                  c,
                  r,
                  spec.layer === 3 ? "╔" : "┌",
                  frameShade,
                  "frame"
                );
              } else if (isTop && c === c2) {
                setCell(
                  c,
                  r,
                  spec.layer === 3 ? "╗" : "┐",
                  frameShade,
                  "frame"
                );
              } else if (isTop) {
                setCell(
                  c,
                  r,
                  spec.layer === 3 ? "═" : "─",
                  frameShade,
                  "frame"
                );
              } else if (isSide) {
                setCell(
                  c,
                  r,
                  spec.layer === 3 ? "║" : "│",
                  frameShade,
                  "frame"
                );
              } else {
                setCell(c, r, " ", baseShade, kind);
              }
            }
          }
        };

        // Main tower shaft
        fillRect(leftCol, topRow, rightCol, baseRow);

        // Facade architectural patterning
        for (let r = topRow + 1; r <= baseRow; r++) {
          const floorOffset = r - topRow;
          const isSlabRow =
            spec.facade === "curtain-glass"
              ? floorOffset % 3 === 0
              : spec.facade === "grid-apartments"
                ? floorOffset % 2 === 0
                : floorOffset % 4 === 0;

          if (spec.facade === "distant-haze") {
            for (let c = leftCol + 1; c <= rightCol - 1; c++) {
              const lit = hash2D(c + spec.seedOffset, r) > 0.68;
              setCell(c, r, lit ? "░" : ".", 0, "wall");
            }
            continue;
          }

          if (isSlabRow) {
            setCell(leftCol, r, "├", frameShade, "frame");
            setCell(rightCol, r, "┤", frameShade, "frame");
            for (let c = leftCol + 1; c <= rightCol - 1; c++) {
              const isMullion =
                spec.facade === "ribbed-deco" &&
                (c === centerCol ||
                  Math.abs(c - centerCol) === Math.floor(bWidth / 4));
              setCell(
                c,
                r,
                isMullion ? "┼" : "─",
                Math.max(0, baseShade),
                "frame"
              );
            }
          } else {
            for (let c = leftCol + 1; c <= rightCol - 1; c++) {
              const localCol = c - leftCol;

              if (spec.facade === "curtain-glass") {
                const isRib = localCol % 3 === 0;
                if (isRib) {
                  setCell(c, r, "│", baseShade, "frame");
                } else {
                  const floorGlow = hash2D(spec.seedOffset, Math.floor(r / 3));
                  const paneSeed = hash2D(c + spec.seedOffset, r * 3.1);
                  if (floorGlow > 0.56 && paneSeed > 0.35) {
                    setCell(c, r, paneSeed > 0.72 ? "▓" : "▒", 3, "window");
                  } else {
                    setCell(c, r, "░", baseShade, "wall");
                  }
                }
              } else if (spec.facade === "grid-apartments") {
                const bayMod = localCol % 3;
                if (bayMod === 0) {
                  setCell(c, r, "│", baseShade, "frame");
                } else {
                  const roomLit =
                    hash2D(Math.floor(c / 3) + spec.seedOffset, r) > 0.45;
                  if (roomLit) {
                    setCell(c, r, bayMod === 1 ? "[" : "]", frameShade, "window");
                  } else {
                    setCell(c, r, "░", Math.max(0, baseShade - 1), "wall");
                  }
                }
              } else if (spec.facade === "ribbed-deco") {
                const dist = Math.abs(c - centerCol);
                if (dist === 0 || dist === Math.floor(bWidth / 4)) {
                  setCell(c, r, "│", frameShade, "frame");
                } else {
                  const lit = hash2D(c * 2.1 + spec.seedOffset, r) > 0.42;
                  setCell(
                    c,
                    r,
                    lit ? (hash2D(c, r + 5) > 0.5 ? "▓" : "▒") : "░",
                    lit ? 3 : baseShade,
                    lit ? "window" : "wall"
                  );
                }
              }
            }
          }
        }

        // Ground-floor recessed lobby entrance
        if (spec.layer >= 2 && bWidth >= 9 && rows - topRow >= 6) {
          const doorHalf = Math.min(2, Math.floor((bWidth - 5) / 2));
          setCell(centerCol - doorHalf - 1, baseRow - 1, "┌", frameShade, "frame");
          setCell(centerCol + doorHalf + 1, baseRow - 1, "┐", frameShade, "frame");
          for (let c = centerCol - doorHalf; c <= centerCol + doorHalf; c++) {
            setCell(c, baseRow - 1, "─", frameShade, "frame");
            setCell(c, baseRow, "▒", 3, "window");
          }
          setCell(centerCol - doorHalf - 1, baseRow, "│", frameShade, "frame");
          setCell(centerCol + doorHalf + 1, baseRow, "│", frameShade, "frame");
        }

        // Rooftop architectural crown details
        if (spec.roof === "stepped-spire" && topRow >= 4) {
          const tier1Half = Math.max(1, Math.floor(bWidth / 3));
          const tier1Top = Math.max(2, topRow - 2);
          fillRect(
            centerCol - tier1Half,
            tier1Top,
            centerCol + tier1Half,
            topRow,
            "window"
          );
          setCell(centerCol - tier1Half, topRow, "┴", frameShade, "frame");
          setCell(centerCol + tier1Half, topRow, "┴", frameShade, "frame");
          for (let c = centerCol - tier1Half + 1; c < centerCol + tier1Half; c++) {
            setCell(c, tier1Top + 1, "▒", 3, "window");
          }

          if (tier1Top >= 3) {
            setCell(centerCol, tier1Top - 1, "│", frameShade, "frame");
            setCell(centerCol, tier1Top - 2, "^", 3, "beacon");
          }
        } else if (spec.roof === "cantilever-deck" && topRow >= 4) {
          // Bangalore cantilevered skydeck landmark crown
          const wingExtend = Math.min(2, Math.floor(bWidth / 4));
          const deckLeft = leftCol - wingExtend;
          const deckRight = rightCol + wingExtend;
          const deckBottom = topRow;
          const deckTop = Math.max(2, topRow - 2);

          fillRect(deckLeft, deckTop, deckRight, deckBottom, "window");
          for (let c = deckLeft + 1; c < deckRight; c++) {
            setCell(c, deckTop + 1, c % 2 === 0 ? "▓" : "═", 3, "window");
            setCell(c, deckBottom, "═", frameShade, "frame");
          }
          setCell(leftCol, deckBottom, "┬", frameShade, "frame");
          setCell(rightCol, deckBottom, "┬", frameShade, "frame");
          setCell(deckLeft, deckBottom, "╚", frameShade, "frame");
          setCell(deckRight, deckBottom, "╝", frameShade, "frame");

          if (deckTop >= 3) {
            const coreHalf = Math.min(2, Math.floor(bWidth / 4));
            fillRect(
              centerCol - coreHalf,
              deckTop - 1,
              centerCol + coreHalf,
              deckTop
            );
            setCell(centerCol, deckTop - 2, "^", 3, "beacon");
          }
        } else if (spec.roof === "gabled" && topRow >= 3) {
          const half = Math.floor(bWidth / 2);
          const peakHeight = Math.max(1, Math.min(2, Math.floor(half / 2)));
          for (let step = 1; step <= peakHeight; step++) {
            const r = topRow - step;
            const span = Math.max(1, half - step * 2);
            setCell(centerCol - span, r, "/", frameShade, "frame");
            setCell(centerCol + span, r, "\\", frameShade, "frame");
            for (let c = centerCol - span + 1; c < centerCol + span; c++) {
              setCell(
                c,
                r,
                step === peakHeight ? "─" : "▒",
                step === peakHeight ? frameShade : baseShade,
                "wall"
              );
            }
          }
          if (topRow - peakHeight - 1 >= 1) {
            setCell(centerCol, topRow - peakHeight - 1, "^", frameShade, "frame");
          }
        } else if (spec.roof === "flat-antenna" && topRow >= 3) {
          const mastCol = centerCol - 1;
          setCell(mastCol, topRow - 1, "│", frameShade, "frame");
          setCell(mastCol, topRow - 2, "*", 3, "beacon");
          if (bWidth >= 7) {
            setCell(centerCol + 1, topRow - 1, "┌", baseShade, "frame");
            setCell(centerCol + 2, topRow - 1, "┐", baseShade, "frame");
          }
        } else if (spec.roof === "water-tank" && topRow >= 3) {
          if (bWidth >= 7) {
            setCell(centerCol - 2, topRow - 1, "┌", baseShade, "frame");
            setCell(centerCol - 1, topRow - 1, "=", baseShade, "frame");
            setCell(centerCol, topRow - 1, "=", baseShade, "frame");
            setCell(centerCol + 1, topRow - 1, "┐", baseShade, "frame");
          } else {
            setCell(centerCol - 1, topRow - 1, "┌", baseShade, "frame");
            setCell(centerCol, topRow - 1, "=", baseShade, "frame");
            setCell(centerCol + 1, topRow - 1, "┐", baseShade, "frame");
          }
        }
      }

      // Pass 3: Subtle Garden City tree canopy tufts across foreground base
      const canopyRow = rows - 1;
      for (let c = 0; c < cols; c++) {
        const nx = c / Math.max(cols - 1, 1);
        const onFlank = nx < 0.36 || nx > 0.64;
        if (!onFlank) {
          continue;
        }
        const treeWave = Math.sin(c * 0.45) + Math.cos(c * 0.23);
        if (treeWave > 0.55) {
          setCell(c, canopyRow, treeWave > 1.1 ? "*" : "#", 2, "foliage");
          if (treeWave > 1.15 && canopyRow > 0) {
            setCell(c, canopyRow - 1, "^", 1, "foliage");
          }
        }
      }

      // Partition into one-time static layer + compact animated overlay
      const fadeCenterY = variant === "footer" ? 0.38 : 0.21;
      const fadeRadiusY = variant === "footer" ? 0.32 : 0.22;
      const minCenterFade = variant === "footer" ? 0.22 : 0.14;
      const staticCells: GridCell[] = [];
      const nextAnimCells: GridCell[] = [];

      for (let r = 0; r < rows; r++) {
        const ny = r / Math.max(rows - 1, 1);
        const y = r * cellHeight;

        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const glyph = glyphBuf[idx] ?? 0;
          if (glyph <= 0) {
            continue;
          }

          const nx = c / Math.max(cols - 1, 1);
          const x = c * CELL_WIDTH;

          const centerDx = (nx - 0.5) / 0.34;
          const centerDy = (ny - fadeCenterY) / fadeRadiusY;
          const centerDistSq = centerDx * centerDx + centerDy * centerDy;
          const centerFade =
            centerDistSq < 1
              ? minCenterFade + (1 - minCenterFade) * centerDistSq
              : 1;

          const kind = kindBuf[idx] ?? "sky";
          const cell: GridCell = {
            x,
            y,
            nx,
            ny,
            baseGlyph: glyph,
            baseShade: shadeBuf[idx] ?? 0,
            alphaBucket: quantizeAlphaBucket(centerFade),
            phase: hash2D(c * 1.7, r * 2.3) * Math.PI * 2,
            kind,
          };

          const isMobile = mobileViewportQuery.matches;
          const shouldAnimate = isMobile
            ? kind === "beacon" ||
              (kind === "window" && hash2D(c * 3.7, r * 1.9) > 0.9) ||
              (kind === "sky" && hash2D(c * 4.3, r * 2.7) > 0.92)
            : kind === "beacon" ||
              (kind === "window" && hash2D(c * 3.7, r * 1.9) > 0.72) ||
              (kind === "wave" && hash2D(c * 2.3, r * 4.1) > 0.72) ||
              (kind === "foliage" && hash2D(c * 1.3, r * 5.7) > 0.65) ||
              (kind === "sky" && hash2D(c * 4.3, r * 2.7) > 0.75);

          if (shouldAnimate) {
            nextAnimCells.push(cell);
          } else {
            staticCells.push(cell);
          }
        }
      }

      // Sort by quantized alpha bucket so globalAlpha changes at most 4x
      staticCells.sort((a, b) => a.alphaBucket - b.alphaBucket);
      nextAnimCells.sort((a, b) => a.alphaBucket - b.alphaBucket);
      animCells = nextAnimCells;

      // Paint static buildings & walls once onto the cached static canvas
      staticCtx.clearRect(0, 0, width, height);
      const sw = CELL_WIDTH * dpr;
      const sh = cellHeight * dpr;
      let currentBucket = -1;
      for (let i = 0; i < staticCells.length; i++) {
        const cell = staticCells[i]!;
        if (cell.alphaBucket !== currentBucket) {
          currentBucket = cell.alphaBucket;
          staticCtx.globalAlpha = ALPHA_BUCKETS[currentBucket]!;
        }
        staticCtx.drawImage(
          atlas,
          cell.baseGlyph * sw,
          cell.baseShade * sh,
          sw,
          sh,
          cell.x,
          cell.y,
          CELL_WIDTH,
          cellHeight
        );
      }
      staticCtx.globalAlpha = 1;
    };

    const drawAnimFrame = (timeMs: number) => {
      if (!atlas || width <= 0 || height <= 0) {
        return;
      }

      animCtx.clearRect(0, 0, width, height);

      const timeSec = timeMs * 0.001;
      const sw = CELL_WIDTH * dpr;
      const sh = cellHeight * dpr;
      const swapCharStar = glyphOf("#");
      const animateCells = !reducedMotionQuery.matches;
      let currentBucket = -1;

      for (let i = 0; i < animCells.length; i++) {
        const cell = animCells[i]!;
        let glyph = cell.baseGlyph;
        let shade = cell.baseShade;

        if (animateCells) {
          if (cell.kind === "wave") {
            const ripple = Math.sin(
              cell.nx * 7.2 - timeSec * 1.25 + cell.ny * 4.0
            );
            if (ripple > 0.65) {
              shade = Math.min(3, shade + 1);
            } else if (ripple < -0.78) {
              shade = Math.max(0, shade - 1);
            }
          } else if (cell.kind === "window") {
            const twinkle = Math.sin(timeSec * 0.85 + cell.phase);
            if (twinkle > 0.82) {
              shade = 3;
            } else if (twinkle < -0.78) {
              shade = Math.max(1, shade - 1);
            }
          } else if (cell.kind === "beacon") {
            const pulse = Math.sin(timeSec * 1.8 + cell.phase);
            shade = pulse > 0 ? 3 : 1;
            if (pulse > 0.55) {
              glyph = swapCharStar;
            }
          } else if (cell.kind === "foliage") {
            const breeze = Math.sin(timeSec * 1.4 + cell.phase);
            if (breeze > 0.72) {
              shade = Math.min(3, shade + 1);
            }
          } else if (cell.kind === "sky") {
            const drift = Math.sin(timeSec * 0.65 + cell.phase);
            if (drift > 0.86) {
              shade = 1;
            }
          }
        }

        if (cell.alphaBucket !== currentBucket) {
          currentBucket = cell.alphaBucket;
          animCtx.globalAlpha = ALPHA_BUCKETS[currentBucket]!;
        }
        animCtx.drawImage(
          atlas,
          glyph * sw,
          shade * sh,
          sw,
          sh,
          cell.x,
          cell.y,
          CELL_WIDTH,
          cellHeight
        );
      }

      animCtx.globalAlpha = 1;
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const shouldRunLoop = () =>
      !reducedMotionQuery.matches &&
      isVisible &&
      !isDocumentHidden &&
      !isScrolling &&
      !isOverlayOpen &&
      animCells.length > 0;

    const animate = (now: number) => {
      if (!shouldRunLoop()) {
        rafId = 0;
        return;
      }

      const interval = mobileViewportQuery.matches
        ? MOBILE_FRAME_INTERVAL_MS
        : FRAME_INTERVAL_MS;
      if (now - lastDrawTime >= interval) {
        lastDrawTime = now;
        drawAnimFrame(now);
      }

      rafId = window.requestAnimationFrame(animate);
    };

    const startOrStopLoop = () => {
      if (!shouldRunLoop()) {
        stopLoop();
        return;
      }
      if (!rafId) {
        lastDrawTime = 0;
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const dw = Math.abs(rect.width - width);
      const dh = Math.abs(rect.height - height);
      if (dw < 2 && dh < 2) {
        return;
      }
      // Ignore minor mobile browser address-bar height changes when width is unchanged
      if (width > 0 && dw < 2 && dh < 120 && mobileViewportQuery.matches) {
        return;
      }
      width = rect.width;
      height = rect.height;
      rebuildGrid();
      drawAnimFrame(performance.now());
      startOrStopLoop();
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    // Pause animation while a modal dialog, sheet, or menu is open so popups stay silky
    const bodyObserver = new MutationObserver(() => {
      const nextOpen =
        document.body.hasAttribute("data-scroll-locked") ||
        document.body.style.pointerEvents === "none";
      if (nextOpen !== isOverlayOpen) {
        isOverlayOpen = nextOpen;
        startOrStopLoop();
      }
    });
    bodyObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-scroll-locked", "style"],
    });

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = entry ? entry.isIntersecting : true;
        startOrStopLoop();
      },
      { rootMargin: "0px" }
    );
    visibilityObserver.observe(container);

    // Pause canvas animation during active wheel/touch scrolling so compositor stays at 60fps
    const onScroll = () => {
      if (!isScrolling) {
        isScrolling = true;
        stopLoop();
      }
      if (scrollTimerId) {
        clearTimeout(scrollTimerId);
      }
      scrollTimerId = setTimeout(() => {
        isScrolling = false;
        scrollTimerId = null;
        startOrStopLoop();
      }, SCROLL_RESUME_DELAY_MS);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const interactiveHost = container.parentElement;

    const onPointerMove = (event: PointerEvent) => {
      if (!spotlightEl || !finePointerQuery.matches || reducedMotionQuery.matches) {
        return;
      }
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      spotlightEl.style.opacity = "1";
      spotlightEl.style.transform = `translate3d(${x - 180}px, ${y - 180}px, 0)`;
    };

    const onPointerLeave = () => {
      if (spotlightEl) {
        spotlightEl.style.opacity = "0";
      }
    };

    if (interactiveHost) {
      interactiveHost.addEventListener("pointermove", onPointerMove, {
        passive: true,
      });
      interactiveHost.addEventListener("pointerleave", onPointerLeave, {
        passive: true,
      });
    }

    const onVisibilityChange = () => {
      isDocumentHidden = document.hidden;
      startOrStopLoop();
    };

    const onMotionChange = () => {
      if (reducedMotionQuery.matches) {
        if (spotlightEl) {
          spotlightEl.style.opacity = "0";
        }
        stopLoop();
        drawAnimFrame(0);
      } else {
        startOrStopLoop();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionQuery.addEventListener("change", onMotionChange);

    if ("fonts" in document) {
      void document.fonts.ready.then(() => {
        if (!isDisposed && width > 0 && height > 0) {
          rebuildGrid();
          drawAnimFrame(performance.now());
        }
      });
    }

    updateSize();

    return () => {
      isDisposed = true;
      stopLoop();
      if (scrollTimerId) {
        clearTimeout(scrollTimerId);
      }
      resizeObserver.disconnect();
      bodyObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener("change", onMotionChange);
      if (interactiveHost) {
        interactiveHost.removeEventListener("pointermove", onPointerMove);
        interactiveHost.removeEventListener("pointerleave", onPointerLeave);
      }
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-background contain-strict select-none"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 85% 58% at 50% 96% in oklab, rgba(0, 0, 255, 0.10) 0%, rgba(0, 0, 255, 0.03) 50%, rgba(255, 255, 255, 0) 82%)",
            "radial-gradient(ellipse 55% 42% at 86% 18% in oklab, rgba(0, 0, 255, 0.07) 0%, rgba(255, 255, 255, 0) 70%)",
            "radial-gradient(ellipse 50% 42% at 14% 62% in oklab, rgba(0, 0, 255, 0.06) 0%, rgba(255, 255, 255, 0) 72%)",
          ].join(", "),
        }}
      />

      <canvas
        ref={staticCanvasRef}
        className="absolute inset-0 size-full font-mono"
      />
      <canvas
        ref={animCanvasRef}
        className="absolute inset-0 size-full transform-gpu font-mono"
      />

      <div
        ref={spotlightRef}
        className="pointer-events-none absolute top-0 left-0 size-[min(360px,100%)] transform-gpu rounded-full opacity-0 transition-opacity duration-200"
        style={{
          background:
            "radial-gradient(circle, rgba(0, 0, 255, 0.12) 0%, rgba(0, 0, 255, 0.04) 42%, rgba(255, 255, 255, 0) 72%)",
        }}
      />

      <div
        className={
          variant === "footer"
            ? "absolute inset-x-0 top-0 h-20"
            : "absolute inset-x-0 bottom-0 h-28"
        }
        style={{
          background:
            variant === "footer"
              ? "linear-gradient(to bottom in oklab, var(--background) 0%, rgba(255, 255, 255, 0) 100%)"
              : "linear-gradient(to bottom in oklab, rgba(255, 255, 255, 0) 0%, var(--background) 100%)",
        }}
      />
    </div>
  );
}
