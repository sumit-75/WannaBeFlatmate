"use client";

import * as React from "react";

const ASCII_RAMP = " .:-=+*#%@";
const CELL_WIDTH = 10;
const CELL_HEIGHT = 17;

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

function hash2D(x: number, y: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function resolveColor(intensity: number, spotlightBoost: number): string {
  const boosted = Math.min(1, intensity + spotlightBoost * 0.45);
  if (boosted > 0.82) {
    return `rgba(248, 113, 113, ${(0.48 + boosted * 0.34).toFixed(2)})`;
  }
  if (boosted > 0.56) {
    return `rgba(220, 38, 38, ${(0.34 + boosted * 0.42).toFixed(2)})`;
  }
  if (boosted > 0.3) {
    return `rgba(153, 27, 27, ${(0.24 + boosted * 0.44).toFixed(2)})`;
  }
  return `rgba(92, 13, 22, ${(0.18 + boosted * 0.36).toFixed(2)})`;
}

export function AsciiHeroBackground() {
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

    let width = 0;
    let height = 0;
    let rafId = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let targetActive = 0;
    let currentActive = 0;

    const drawField = () => {
      if (width === 0 || height === 0) {
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const computedFont = getComputedStyle(canvas).fontFamily;
      ctx.font = `13px ${computedFont || "monospace"}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const cols = Math.ceil(width / CELL_WIDTH);
      const rows = Math.ceil(height / CELL_HEIGHT);
      const spotlightRadius = Math.min(width, height) * 0.24;

      for (let row = 0; row < rows; row++) {
        const ny = row / Math.max(rows - 1, 1);
        const y = row * CELL_HEIGHT + CELL_HEIGHT * 0.5;

        for (let col = 0; col < cols; col++) {
          const nx = col / Math.max(cols - 1, 1);
          const x = col * CELL_WIDTH + CELL_WIDTH * 0.5;

          // Undulating terrain contour wave rising in the lower 55% of the hero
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

          // Architectural skyline towers in background flank zones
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
                intensity = 0.58;
                glyphIndex = 4; // '=' / architectural outline
              } else if (isLitWindow) {
                intensity = 0.72 + hash2D(col + 3, row) * 0.25;
                glyphIndex = Math.min(
                  ASCII_RAMP.length - 1,
                  5 + Math.floor(hash2D(col, row + 7) * 4)
                );
              } else {
                intensity = 0.14;
                glyphIndex = 1; // '.' subtle tower texture
              }
              break;
            }
          }

          if (!inTower) {
            if (ny > horizonWave) {
              const depth = Math.min(1, (ny - horizonWave) / 0.26);
              const stripe = Math.sin(nx * 24 + ny * 32) * 0.5 + 0.5;
              intensity = 0.32 + depth * 0.45 + stripe * 0.16;
              glyphIndex = Math.min(
                ASCII_RAMP.length - 1,
                Math.floor(intensity * (ASCII_RAMP.length - 1))
              );
            } else if (ny > ridgeWave) {
              const contourDist = Math.abs(ny - ridgeWave);
              if (contourDist < 0.022) {
                intensity = 0.78;
                glyphIndex = 7; // '#' crisp crest line
              } else {
                const band =
                  (Math.sin(nx * 15 - ny * 18) +
                    Math.cos(nx * 8 + ny * 26)) *
                  0.25;
                intensity = Math.max(0.12, 0.36 + band);
                glyphIndex = Math.min(
                  ASCII_RAMP.length - 2,
                  Math.max(1, Math.floor(intensity * 6))
                );
              }
            } else {
              // Upper sky: sparse subtle red ASCII matrix dust
              const seed = hash2D(col, row);
              if (seed > 0.87) {
                intensity = 0.16 + (seed - 0.87) * 2.2;
                glyphIndex = seed > 0.96 ? 3 : 1 + Math.floor((seed - 0.87) * 14);
              }
            }
          }

          // Pointer ember spotlight on hover-capable devices without reduced motion
          let spotlight = 0;
          if (currentActive > 0.01 && spotlightRadius > 0) {
            const dx = x - pointerX;
            const dy = y - pointerY;
            const dist = Math.hypot(dx, dy);
            if (dist < spotlightRadius) {
              spotlight = (1 - dist / spotlightRadius) * currentActive;
              if (glyphIndex < 1) {
                glyphIndex = 2;
                intensity = 0.2;
              } else if (spotlight > 0.35) {
                glyphIndex = Math.min(ASCII_RAMP.length - 1, glyphIndex + 2);
              }
            }
          }

          if (glyphIndex <= 0) {
            continue;
          }

          // Keep central hero headline & subtitle calm and highly legible
          const centerDx = (nx - 0.5) / 0.34;
          const centerDy = (ny - 0.22) / 0.19;
          const centerDistSq = centerDx * centerDx + centerDy * centerDy;
          const centerFade =
            centerDistSq < 1
              ? 0.22 + 0.78 * centerDistSq
              : 1;

          const char = ASCII_RAMP[glyphIndex] ?? ".";
          ctx.globalAlpha = centerFade;
          ctx.fillStyle = resolveColor(intensity, spotlight);
          ctx.fillText(char, x, y);
        }
      }

      ctx.globalAlpha = 1;
    };

    const tick = () => {
      const diff = targetActive - currentActive;
      if (Math.abs(diff) > 0.01) {
        currentActive += diff * 0.18;
        drawField();
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentActive = targetActive;
        drawField();
        rafId = 0;
      }
    };

    const requestRedraw = () => {
      if (reducedMotionQuery.matches) {
        currentActive = 0;
        targetActive = 0;
        drawField();
        return;
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      drawField();
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    updateSize();

    const heroElement = container.closest("section");

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointerQuery.matches || reducedMotionQuery.matches) {
        return;
      }
      const rect = container.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      targetActive = 1;
      requestRedraw();
    };

    const onPointerLeave = () => {
      targetActive = 0;
      requestRedraw();
    };

    if (heroElement) {
      heroElement.addEventListener("pointermove", onPointerMove, {
        passive: true,
      });
      heroElement.addEventListener("pointerleave", onPointerLeave, {
        passive: true,
      });
    }

    const onMotionChange = () => {
      if (reducedMotionQuery.matches) {
        currentActive = 0;
        targetActive = 0;
      }
      drawField();
    };

    reducedMotionQuery.addEventListener("change", onMotionChange);

    return () => {
      resizeObserver.disconnect();
      reducedMotionQuery.removeEventListener("change", onMotionChange);
      if (heroElement) {
        heroElement.removeEventListener("pointermove", onPointerMove);
        heroElement.removeEventListener("pointerleave", onPointerLeave);
      }
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#060203] select-none"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(ellipse 85% 58% at 50% 96% in oklab, rgba(153, 27, 27, 0.44) 0%, rgba(69, 10, 10, 0.22) 48%, rgba(6, 2, 3, 0) 82%)",
            "radial-gradient(ellipse 55% 42% at 86% 18% in oklab, rgba(127, 29, 29, 0.22) 0%, rgba(6, 2, 3, 0) 70%)",
            "radial-gradient(ellipse 50% 42% at 14% 62% in oklab, rgba(127, 29, 29, 0.18) 0%, rgba(6, 2, 3, 0) 72%)",
          ].join(", "),
        }}
      />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 size-full font-mono"
      />

      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background:
            "linear-gradient(to bottom in oklab, rgba(6, 2, 3, 0) 0%, rgba(6, 2, 3, 0.88) 100%)",
        }}
      />
    </div>
  );
}
