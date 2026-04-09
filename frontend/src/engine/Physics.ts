import { CELL_SIZE, PLAYER_SIZE } from '../types';

export const GRAVITY = 800;
export const MOVE_SPEED = 200;
export const JUMP_VELOCITY = -400;
export const MAX_FALL_SPEED = 600;

export interface PhysicsResult {
  x: number;
  y: number;
  vx: number;
  vy: number;
  grounded: boolean;
}

export function resolvePhysics(
  x: number,
  y: number,
  vx: number,
  vy: number,
  dt: number,
  tiles: Record<string, { tileId: string; x: number; y: number }>,
  gridCols: number,
  gridRows: number,
): PhysicsResult {
  const ts = CELL_SIZE;
  const pw = PLAYER_SIZE;
  const ph = PLAYER_SIZE;
  const eps = 0.001;

  vy = Math.min(vy + GRAVITY * dt, MAX_FALL_SPEED);

  let grounded = false;

  // --- X axis ---
  let nx = x + vx * dt;
  nx = Math.max(0, Math.min(nx, gridCols * ts - pw));

  let xCollided = false;
  const xMinGX = Math.max(0, Math.floor((nx + eps) / ts));
  const xMaxGX = Math.min(gridCols - 1, Math.floor((nx + pw - eps) / ts));
  const xMinGY = Math.max(0, Math.floor((y + eps) / ts));
  const xMaxGY = Math.min(gridRows - 1, Math.floor((y + ph - eps) / ts));

  for (let gy = xMinGY; gy <= xMaxGY && !xCollided; gy++) {
    for (let gx = xMinGX; gx <= xMaxGX && !xCollided; gx++) {
      if (tiles[`${gx},${gy}`] !== undefined) {
        if (vx > 0) nx = gx * ts - pw;
        else if (vx < 0) nx = (gx + 1) * ts;
        vx = 0;
        xCollided = true;
      }
    }
  }

  // --- Y axis ---
  let ny = y + vy * dt;
  ny = Math.max(0, Math.min(ny, gridRows * ts - ph));

  let yCollided = false;
  const yMinGX = Math.max(0, Math.floor((nx + eps) / ts));
  const yMaxGX = Math.min(gridCols - 1, Math.floor((nx + pw - eps) / ts));
  const yMinGY = Math.max(0, Math.floor((ny + eps) / ts));
  const yMaxGY = Math.min(gridRows - 1, Math.floor((ny + ph - eps) / ts));

  if (vy >= 0) {
    for (let gy = yMinGY; gy <= yMaxGY && !yCollided; gy++) {
      for (let gx = yMinGX; gx <= yMaxGX && !yCollided; gx++) {
        if (tiles[`${gx},${gy}`] !== undefined) {
          ny = gy * ts - ph;
          vy = 0;
          grounded = true;
          yCollided = true;
        }
      }
    }
  } else {
    for (let gy = yMaxGY; gy >= yMinGY && !yCollided; gy--) {
      for (let gx = yMinGX; gx <= yMaxGX && !yCollided; gx++) {
        if (tiles[`${gx},${gy}`] !== undefined) {
          ny = (gy + 1) * ts;
          vy = 0;
          yCollided = true;
        }
      }
    }
  }

  if (ny >= gridRows * ts - ph - eps) {
    grounded = true;
    if (vy > 0) vy = 0;
  }

  return { x: nx, y: ny, vx, vy, grounded };
}
