import { describe, it, expect } from 'vitest';
import {
  createGameState,
  updateGame,
} from '../../frontend/src/engine/GameEngine';
import type { GameState, InputState } from '../../frontend/src/engine/GameEngine';
import { CELL_SIZE, PLAYER_SIZE } from '../../frontend/src/types';
import { MOVE_SPEED, JUMP_VELOCITY } from '../../frontend/src/engine/Physics';

const NO_INPUT: InputState = { left: false, right: false, jump: false };

describe('GameEngine', () => {
  describe('createGameState', () => {
    it('플레이어 스폰 위치에 플레이어를 배치한다', () => {
      const entities = [{ entityId: 'player_spawn', x: 2, y: 10 }];
      const state = createGameState({}, entities, 16, 12);

      const expectedX = 2 * CELL_SIZE + (CELL_SIZE - PLAYER_SIZE) / 2;
      const expectedY = 10 * CELL_SIZE + (CELL_SIZE - PLAYER_SIZE);
      expect(state.player.x).toBe(expectedX);
      expect(state.player.y).toBe(expectedY);
      expect(state.player.vx).toBe(0);
      expect(state.player.vy).toBe(0);
    });

    it('스폰 포인트가 없으면 (0, 0)에 배치한다', () => {
      const state = createGameState({}, [], 16, 12);
      expect(state.player.x).toBe(0);
      expect(state.player.y).toBe(0);
    });

    it('player_spawn 엔티티는 게임 엔티티 목록에서 제거된다', () => {
      const entities = [
        { entityId: 'player_spawn', x: 0, y: 0 },
        { entityId: 'slime', x: 5, y: 5 },
        { entityId: 'coin', x: 3, y: 3 },
      ];
      const state = createGameState({}, entities, 16, 12);

      expect(state.entities).toHaveLength(2);
      expect(state.entities.find((e) => e.entityId === 'player_spawn')).toBeUndefined();
      expect(state.entities.find((e) => e.entityId === 'slime')).toBeDefined();
      expect(state.entities.find((e) => e.entityId === 'coin')).toBeDefined();
    });

    it('타일 데이터를 그대로 보존한다', () => {
      const tiles = {
        '0,11': { tileId: 'grass', x: 0, y: 11 },
        '1,11': { tileId: 'stone', x: 1, y: 11 },
      };
      const state = createGameState(tiles, [], 16, 12);
      expect(state.tiles).toEqual(tiles);
    });

    it('그리드 크기를 저장한다', () => {
      const state = createGameState({}, [], 16, 12);
      expect(state.gridCols).toBe(16);
      expect(state.gridRows).toBe(12);
    });
  });

  describe('updateGame', () => {
    function makeState(overrides?: Partial<GameState>): GameState {
      return {
        player: { x: 100, y: 100, vx: 0, vy: 0, grounded: true },
        tiles: {},
        entities: [],
        gridCols: 16,
        gridRows: 12,
        ...overrides,
      };
    }

    it('오른쪽 입력 시 플레이어가 오른쪽으로 이동한다', () => {
      const state = makeState();
      const input: InputState = { left: false, right: true, jump: false };
      const next = updateGame(state, 0.1, input);
      expect(next.player.x).toBeGreaterThan(state.player.x);
    });

    it('왼쪽 입력 시 플레이어가 왼쪽으로 이동한다', () => {
      const state = makeState();
      const input: InputState = { left: true, right: false, jump: false };
      const next = updateGame(state, 0.1, input);
      expect(next.player.x).toBeLessThan(state.player.x);
    });

    it('점프 입력 시 grounded 상태에서 위로 올라간다', () => {
      const state = makeState({
        player: { x: 100, y: 300, vx: 0, vy: 0, grounded: true },
      });
      const input: InputState = { left: false, right: false, jump: true };
      const next = updateGame(state, 0.016, input);
      expect(next.player.vy).toBeLessThan(0);
    });

    it('공중에서는 점프 입력이 무시된다', () => {
      const state = makeState({
        player: { x: 100, y: 100, vx: 0, vy: 50, grounded: false },
      });
      const input: InputState = { left: false, right: false, jump: true };
      const next = updateGame(state, 0.016, input);
      // vy should increase due to gravity, not jump
      expect(next.player.vy).toBeGreaterThan(state.player.vy);
    });

    it('입력 없이도 중력이 적용된다', () => {
      const state = makeState({
        player: { x: 100, y: 100, vx: 0, vy: 0, grounded: false },
      });
      const next = updateGame(state, 0.1, NO_INPUT);
      expect(next.player.y).toBeGreaterThan(state.player.y);
    });

    it('타일 위에 서 있으면 grounded 된다', () => {
      const tiles = {
        '2,8': { tileId: 'grass', x: 2, y: 8 },
        '3,8': { tileId: 'grass', x: 3, y: 8 },
      };
      const playerY = 8 * CELL_SIZE - PLAYER_SIZE;
      const state = makeState({
        player: { x: 2 * CELL_SIZE, y: playerY, vx: 0, vy: 10, grounded: false },
        tiles,
      });
      const next = updateGame(state, 0.016, NO_INPUT);
      expect(next.player.grounded).toBe(true);
    });

    it('좌우 동시 입력 시 이동하지 않는다', () => {
      const state = makeState();
      const input: InputState = { left: true, right: true, jump: false };
      const next = updateGame(state, 0.1, input);
      // Left and right cancel out, vx = 0
      expect(next.player.x).toBeCloseTo(state.player.x, 0);
    });
  });
});
