"use client";

import * as React from "react";

const ASCII_RAMP = " .:-=+*#%@";
const CELL_WIDTH = 11;
const FRAME_INTERVAL_MS = 42; // ~24fps smooth ambient wave without saturating GPU

const SHADE_COLORS = [
  "rgba(153, 27, 27, 0.16)",
  "rgba(185, 28, 28, 0.28)",
  "rgba(200, 35, 35, 0.46)",
  "rgba(185, 28, 28, 0.72)",
] as const;

interface TowerSpec {
  centerRatio: number;
  widthCols: number;
  heightRatio: number;
  crownCols: number;
}

const SKYLINE_TOWERS: readonly TowerSpec[] = [
  { centerRatio: 0.07, widthCols: 9, heightRatio: 0.34, crownCols: 5 },
  { centerRatio: 0.16, widthCols: 12, heightRatio: 0.48, crownCols: 8 },
  { centerRatio: 0.27, widthCols: 8, heightRatio: 0.29, crownCols: 4 },
  { centerRatio: 0.38, widthCols: 10, heightRatio: 0.24, crownCols: 6 },
  { centerRatio: 0.62, widthCols: 9, heightRatio: 0.26, crownCols: 5 },
  { centerRatio: 0.74, widthCols: 11, heightRatio: 0.41, crownCols: 7 },
  { centerRatio: 0.86, widthCols: 14, heightRatio: 0.54, crownCols: 10 },
  { centerRatio: 0.94, widthCols: 8, heightRatio: 0.36, crownCols: 4 },
] as const;

interface GridCell {
  x: number;
  y: number;
  nx: number;
  ny: number;
  baseGlyph: number;
  baseShade: number;
  centerFade: number;
  phase: number;
  kind: "sky" | "wave" | "tower" | "window";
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
  atlas.width = Math.ceil(ASCII_RAMP.length * cellW * dpr);
  atlas.height = Math.ceil(SHADE_COLORS.length * cellH * dpr);

  const actx = atlas.getContext("2d");
  if (!actx) {
    return atlas;
  }

  actx.setTransform(dpr, 0, 0, dpr, 0, 0);
  actx.font = `13px ${fontFamily || "monospace"}`;
  actx.textAlign = "center";
  actx.textBaseline = "middle";

  for (let shadeIdx = 0; shadeIdx < SHADE_COLORS.length; shadeIdx++) {
    actx.fillStyle = SHADE_COLORS[shadeIdx];
    const centerY = shadeIdx * cellH + cellH * 0.5;
    for (let glyphIdx = 1; glyphIdx < ASCII_RAMP.length; glyphIdx++) {
      const char = ASCII_RAMP[glyphIdx];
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
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const finePointerQuery = window.matchMedia("(hover: hover)");

    const cellHeight = variant === "footer" ? 16 : 18;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let atlas: HTMLCanvasElement | null = null;
    let cells: GridCell[] = [];
    let rafId = 0;
    let lastDrawTime = 0;
    let isVisible = true;
    let isDocumentHidden = document.hidden;
    let isDisposed = false;

    let pointerX = -9999;
    let pointerY = -9999;
    let targetSpotlight = 0;
    let currentSpotlight = 0;

    const rebuildGrid = () => {
      if (width <= 0 || height <= 0) {
        return;
      }

      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const computedFont = getComputedStyle(canvas).fontFamily;
      atlas = createGlyphAtlas(computedFont, CELL_WIDTH, cellHeight, dpr);

      const cols = Math.ceil(width / CELL_WIDTH);
      const rows = Math.ceil(height / cellHeight);
      const nextCells: GridCell[] = [];

      const fadeCenterY = variant === "footer" ? 0.38 : 0.22;
      const fadeRadiusY = variant === "footer" ? 0.3 : 0.2;
      const minCenterFade = variant === "footer" ? 0.24 : 0.16;

      for (let row = 0; row < rows; row++) {
        const ny = row / Math.max(rows - 1, 1);
        const y = row * cellHeight;

        for (let col = 0; col < cols; col++) {
          const nx = col / Math.max(cols - 1, 1);
          const x = col * CELL_WIDTH;

          const ridgeWave =
            0.52 +
            0.09 * Math.sin(nx * 6.4 + 0.4) +
            0.05 * Math.cos(nx * 14.2 - 1.1);
          const horizonWave =
            0.74 +
            0.07 * Math.sin(nx * 4.8 - 0.8) +
            0.04 * Math.sin(nx * 11.5 + 0.5);

          let intensity = 0;
          let glyphIndex = -1;
          let kind: GridCell["kind"] = "sky";

          let inTower = false;
          for (const tower of SKYLINE_TOWERS) {
            const towerCenterCol = Math.round(tower.centerRatio * cols);
            const halfW = Math.floor(tower.widthCols / 2);
            const distFromCenter = Math.abs(col - towerCenterCol);
            const towerTop = 1 - tower.heightRatio;
            const crownRows = 0.04;

            const isCrown =
              ny >= towerTop - crownRows &&
              ny < towerTop &&
              distFromCenter <= Math.floor(tower.crownCols / 2);

            if ((distFromCenter <= halfW && ny >= towerTop) || isCrown) {
              inTower = true;
              const isEdge =
                distFromCenter === halfW || Math.abs(ny - towerTop) < 0.018;
              const isLitWindow =
                !isEdge &&
                row % 2 === 0 &&
                (col - towerCenterCol) % 2 !== 0 &&
                hash2D(col, row) > 0.34;

              if (isEdge) {
                intensity = 0.62;
                glyphIndex = 4;
                kind = "tower";
              } else if (isLitWindow) {
                intensity = 0.7 + hash2D(col + 3, row) * 0.25;
                glyphIndex = Math.min(
                  ASCII_RAMP.length - 1,
                  5 + Math.floor(hash2D(col, row + 7) * 4)
                );
                kind = "window";
              } else {
                intensity = 0.16;
                glyphIndex = 1;
                kind = "tower";
              }
              break;
            }
          }

          if (!inTower) {
            if (ny > horizonWave) {
              const depth = Math.min(1, (ny - horizonWave) / 0.26);
              const stripe = Math.sin(nx * 24 + ny * 32) * 0.5 + 0.5;
              intensity = 0.32 + depth * 0.44 + stripe * 0.16;
              glyphIndex = Math.min(
                ASCII_RAMP.length - 1,
                Math.floor(intensity * (ASCII_RAMP.length - 1))
              );
              kind = "wave";
            } else if (ny > ridgeWave) {
              const contourDist = Math.abs(ny - ridgeWave);
              kind = "wave";
              if (contourDist < 0.022) {
                intensity = 0.8;
                glyphIndex = 7;
              } else {
                const band =
                  (Math.sin(nx * 15 - ny * 18) +
                    Math.cos(nx * 8 + ny * 26)) *
                  0.25;
                intensity = Math.max(0.14, 0.36 + band);
                glyphIndex = Math.min(
                  ASCII_RAMP.length - 2,
                  Math.max(1, Math.floor(intensity * 6))
                );
              }
            } else {
              const seed = hash2D(col, row);
              if (seed > 0.82) {
                intensity = 0.18 + (seed - 0.82) * 1.8;
                glyphIndex =
                  seed > 0.95 ? 3 : 1 + Math.floor((seed - 0.82) * 12);
                kind = "sky";
              }
            }
          }

          if (glyphIndex <= 0) {
            continue;
          }

          const centerDx = (nx - 0.5) / 0.36;
          const centerDy = (ny - fadeCenterY) / fadeRadiusY;
          const centerDistSq = centerDx * centerDx + centerDy * centerDy;
          const centerFade =
            centerDistSq < 1
              ? minCenterFade + (1 - minCenterFade) * centerDistSq
              : 1;

          const baseShade =
            intensity > 0.82 ? 3 : intensity > 0.56 ? 2 : intensity > 0.3 ? 1 : 0;

          nextCells.push({
            x,
            y,
            nx,
            ny,
            baseGlyph: glyphIndex,
            baseShade,
            centerFade,
            phase: hash2D(col * 1.7, row * 2.3) * Math.PI * 2,
            kind,
          });
        }
      }

      cells = nextCells;
    };

    const drawFrame = (timeMs: number) => {
      if (!atlas || width <= 0 || height <= 0) {
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const timeSec = timeMs * 0.001;
      const spotlightRadius = Math.min(width, height) * 0.22;
      const spotlightRadiusSq = spotlightRadius * spotlightRadius;
      const sw = CELL_WIDTH * dpr;
      const sh = cellHeight * dpr;
      const hasSpotlight = currentSpotlight > 0.02 && spotlightRadius > 0;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        let glyph = cell.baseGlyph;
        let shade = cell.baseShade;

        if (!reducedMotionQuery.matches) {
          if (cell.kind === "wave") {
            const ripple = Math.sin(
              cell.nx * 7.5 - timeSec * 1.35 + cell.ny * 4.2
            );
            if (ripple > 0.65) {
              shade = Math.min(3, shade + 1);
              glyph = Math.min(ASCII_RAMP.length - 1, glyph + 1);
            } else if (ripple < -0.75) {
              shade = Math.max(0, shade - 1);
            }
          } else if (cell.kind === "window") {
            const twinkle = Math.sin(timeSec * 0.9 + cell.phase);
            if (twinkle > 0.82) {
              shade = 3;
            } else if (twinkle < -0.78) {
              shade = Math.max(1, shade - 1);
            }
          } else if (cell.kind === "sky") {
            const drift = Math.sin(timeSec * 0.7 + cell.phase);
            if (drift > 0.85) {
              shade = Math.min(2, shade + 1);
            }
          }
        }

        if (hasSpotlight) {
          const dx = cell.x + CELL_WIDTH * 0.5 - pointerX;
          const dy = cell.y + cellHeight * 0.5 - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq < spotlightRadiusSq) {
            const boost =
              (1 - Math.sqrt(distSq) / spotlightRadius) * currentSpotlight;
            if (boost > 0.35) {
              shade = Math.min(3, shade + 1);
              glyph = Math.min(ASCII_RAMP.length - 1, glyph + 2);
            } else if (boost > 0.12) {
              glyph = Math.min(ASCII_RAMP.length - 1, glyph + 1);
            }
          }
        }

        ctx.globalAlpha = cell.centerFade;
        ctx.drawImage(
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

      ctx.globalAlpha = 1;
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const animate = (now: number) => {
      if (reducedMotionQuery.matches || !isVisible || isDocumentHidden) {
        rafId = 0;
        return;
      }

      if (now - lastDrawTime >= FRAME_INTERVAL_MS) {
        lastDrawTime = now;
        currentSpotlight += (targetSpotlight - currentSpotlight) * 0.2;
        if (targetSpotlight === 0 && currentSpotlight < 0.01) {
          currentSpotlight = 0;
        }
        drawFrame(now);
      }

      rafId = window.requestAnimationFrame(animate);
    };

    const startOrStopLoop = () => {
      if (reducedMotionQuery.matches || !isVisible || isDocumentHidden) {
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
      if (
        Math.abs(rect.width - width) < 2 &&
        Math.abs(rect.height - height) < 2
      ) {
        return;
      }
      width = rect.width;
      height = rect.height;
      rebuildGrid();
      drawFrame(performance.now());
      startOrStopLoop();
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = entry ? entry.isIntersecting : true;
        startOrStopLoop();
      },
      { rootMargin: "180px 0px" }
    );
    visibilityObserver.observe(container);

    const interactiveHost = container.parentElement;

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointerQuery.matches || reducedMotionQuery.matches) {
        return;
      }
      const rect = container.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      targetSpotlight = 1;
    };

    const onPointerLeave = () => {
      targetSpotlight = 0;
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
        currentSpotlight = 0;
        targetSpotlight = 0;
        stopLoop();
        drawFrame(0);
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
          drawFrame(performance.now());
        }
      });
    }

    updateSize();

    return () => {
      isDisposed = true;
      stopLoop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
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
            "radial-gradient(ellipse 85% 58% at 50% 96% in oklab, rgba(200, 35, 35, 0.12) 0%, rgba(200, 35, 35, 0.04) 50%, rgba(250, 246, 240, 0) 82%)",
            "radial-gradient(ellipse 55% 42% at 86% 18% in oklab, rgba(185, 28, 28, 0.08) 0%, rgba(250, 246, 240, 0) 70%)",
            "radial-gradient(ellipse 50% 42% at 14% 62% in oklab, rgba(185, 28, 28, 0.07) 0%, rgba(250, 246, 240, 0) 72%)",
          ].join(", "),
        }}
      />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 size-full transform-gpu font-mono"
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
              ? "linear-gradient(to bottom in oklab, var(--background) 0%, rgba(250, 246, 240, 0) 100%)"
              : "linear-gradient(to bottom in oklab, rgba(250, 246, 240, 0) 0%, var(--background) 100%)",
        }}
      />
    </div>
  );
}
