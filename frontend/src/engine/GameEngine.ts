import { CELL_SIZE, PLAYER_SIZE } from '../types';
import { resolvePhysics, MOVE_SPEED, JUMP_VELOCITY } from './Physics';

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  grounded: boolean;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
}

export interface GameState {
  player: PlayerState;
  tiles: Record<string, { tileId: string; x: number; y: number }>;
  entities: Array<{ entityId: string; x: number; y: number }>;
  gridCols: number;
  gridRows: number;
}

export function createGameState(
  tiles: Record<string, { tileId: string; x: number; y: number }>,
  entities: Array<{ entityId: string; x: number; y: number }>,
  gridCols: number,
  gridRows: number,
): GameState {
  const spawn = entities.find((e) => e.entityId === 'player_spawn');
  const spawnX = spawn
    ? spawn.x * CELL_SIZE + (CELL_SIZE - PLAYER_SIZE) / 2
    : 0;
  const spawnY = spawn
    ? spawn.y * CELL_SIZE + (CELL_SIZE - PLAYER_SIZE)
    : 0;

  return {
    player: { x: spawnX, y: spawnY, vx: 0, vy: 0, grounded: false },
    tiles,
    entities: entities.filter((e) => e.entityId !== 'player_spawn'),
    gridCols,
    gridRows,
  };
}

export function updateGame(
  state: GameState,
  dt: number,
  input: InputState,
): GameState {
  let vx = 0;
  if (input.left) vx -= MOVE_SPEED;
  if (input.right) vx += MOVE_SPEED;

  let vy = state.player.vy;
  if (input.jump && state.player.grounded) {
    vy = JUMP_VELOCITY;
  }

  const result = resolvePhysics(
    state.player.x,
    state.player.y,
    vx,
    vy,
    dt,
    state.tiles,
    state.gridCols,
    state.gridRows,
  );

  return {
    ...state,
    player: result,
  };
}
