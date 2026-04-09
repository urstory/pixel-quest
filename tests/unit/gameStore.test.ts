import { describe, it, expect, beforeEach } from 'vitest';
import { useGameStore } from '../../frontend/src/stores/gameStore';

describe('gameStore', () => {
  beforeEach(() => {
    useGameStore.setState({
      isPlaying: false,
      gameState: null,
      input: { left: false, right: false, jump: false },
    });
  });

  it('초기 상태: 플레이 중이 아님', () => {
    const state = useGameStore.getState();
    expect(state.isPlaying).toBe(false);
    expect(state.gameState).toBeNull();
  });

  it('startGame: 플레이 모드로 전환되고 게임 상태가 초기화된다', () => {
    const tiles = { '0,11': { tileId: 'grass', x: 0, y: 11 } };
    const entities = [{ entityId: 'player_spawn', x: 2, y: 10 }];

    useGameStore.getState().startGame(tiles, entities, 16, 12);
    const state = useGameStore.getState();

    expect(state.isPlaying).toBe(true);
    expect(state.gameState).not.toBeNull();
    expect(state.gameState!.tiles).toEqual(tiles);
    expect(state.gameState!.gridCols).toBe(16);
    expect(state.gameState!.gridRows).toBe(12);
  });

  it('stopGame: 에디터 모드로 돌아가고 게임 상태가 초기화된다', () => {
    useGameStore.getState().startGame({}, [], 16, 12);
    expect(useGameStore.getState().isPlaying).toBe(true);

    useGameStore.getState().stopGame();
    const state = useGameStore.getState();

    expect(state.isPlaying).toBe(false);
    expect(state.gameState).toBeNull();
    expect(state.input).toEqual({ left: false, right: false, jump: false });
  });

  it('setInput: 입력 상태를 업데이트한다', () => {
    useGameStore.getState().setInput('left', true);
    expect(useGameStore.getState().input.left).toBe(true);
    expect(useGameStore.getState().input.right).toBe(false);

    useGameStore.getState().setInput('right', true);
    expect(useGameStore.getState().input.right).toBe(true);

    useGameStore.getState().setInput('left', false);
    expect(useGameStore.getState().input.left).toBe(false);
  });

  it('setInput: jump 입력을 설정할 수 있다', () => {
    useGameStore.getState().setInput('jump', true);
    expect(useGameStore.getState().input.jump).toBe(true);

    useGameStore.getState().setInput('jump', false);
    expect(useGameStore.getState().input.jump).toBe(false);
  });

  it('tick: 게임 상태가 없으면 아무것도 하지 않는다', () => {
    useGameStore.getState().tick(0.016);
    expect(useGameStore.getState().gameState).toBeNull();
  });

  it('tick: 게임 상태를 업데이트한다', () => {
    useGameStore.getState().startGame({}, [], 16, 12);
    const before = useGameStore.getState().gameState!.player.y;

    useGameStore.getState().tick(0.1);
    const after = useGameStore.getState().gameState!.player.y;

    // Gravity should move player down
    expect(after).toBeGreaterThan(before);
  });

  it('tick: 입력에 따라 플레이어가 이동한다', () => {
    useGameStore.getState().startGame({}, [], 16, 12);
    useGameStore.getState().setInput('right', true);

    const before = useGameStore.getState().gameState!.player.x;
    useGameStore.getState().tick(0.1);
    const after = useGameStore.getState().gameState!.player.x;

    expect(after).toBeGreaterThan(before);
  });

  it('startGame: 입력 상태를 초기화한다', () => {
    useGameStore.getState().setInput('left', true);
    useGameStore.getState().setInput('jump', true);

    useGameStore.getState().startGame({}, [], 16, 12);
    const state = useGameStore.getState();

    expect(state.input).toEqual({ left: false, right: false, jump: false });
  });
});
