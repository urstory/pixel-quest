import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PlayMode from '../../frontend/src/editors/PlayMode';
import { useGameStore } from '../../frontend/src/stores/gameStore';
import { CELL_SIZE, PLAYER_SIZE, GRID_COLS, GRID_ROWS } from '../../frontend/src/types';

function renderPlayMode() {
  return render(
    <MemoryRouter>
      <PlayMode />
    </MemoryRouter>,
  );
}

function startGameWithDefaults(
  tiles: Record<string, { tileId: string; x: number; y: number }> = {},
  entities: Array<{ entityId: string; x: number; y: number }> = [],
) {
  useGameStore.getState().startGame(tiles, entities, GRID_COLS, GRID_ROWS);
}

describe('PlayMode', () => {
  beforeEach(() => {
    useGameStore.setState({
      isPlaying: false,
      gameState: null,
      input: { left: false, right: false, jump: false },
    });
  });

  it('gameState가 없으면 아무것도 렌더링하지 않는다', () => {
    const { container } = renderPlayMode();
    expect(container.querySelector('[data-testid="play-mode"]')).toBeNull();
  });

  it('게임 시작 시 플레이 모드가 렌더링된다', () => {
    startGameWithDefaults();
    renderPlayMode();
    expect(screen.getByTestId('play-mode')).toBeDefined();
  });

  it('게임 뷰가 올바른 크기로 렌더링된다', () => {
    startGameWithDefaults();
    renderPlayMode();
    const gameView = screen.getByTestId('game-view');
    expect(gameView.style.width).toBe(`${GRID_COLS * CELL_SIZE}px`);
    expect(gameView.style.height).toBe(`${GRID_ROWS * CELL_SIZE}px`);
  });

  it('배치된 타일이 게임 화면에 렌더링된다', () => {
    const tiles = {
      '0,11': { tileId: 'grass', x: 0, y: 11 },
      '1,11': { tileId: 'stone', x: 1, y: 11 },
    };
    startGameWithDefaults(tiles);
    renderPlayMode();

    const grassTile = screen.getByTestId('game-tile-0-11');
    expect(grassTile.style.backgroundColor).toBe('rgb(74, 222, 128)'); // #4ade80

    const stoneTile = screen.getByTestId('game-tile-1-11');
    expect(stoneTile.style.backgroundColor).toBe('rgb(156, 163, 175)'); // #9ca3af
  });

  it('플레이어가 렌더링된다', () => {
    startGameWithDefaults();
    renderPlayMode();
    const player = screen.getByTestId('player');
    expect(player).toBeDefined();
    expect(player.style.width).toBe(`${PLAYER_SIZE}px`);
    expect(player.style.height).toBe(`${PLAYER_SIZE}px`);
  });

  it('플레이어가 스폰 위치에 나타난다', () => {
    const entities = [{ entityId: 'player_spawn', x: 3, y: 10 }];
    startGameWithDefaults({}, entities);
    renderPlayMode();

    const player = screen.getByTestId('player');
    const expectedX = 3 * CELL_SIZE + (CELL_SIZE - PLAYER_SIZE) / 2;
    const expectedY = 10 * CELL_SIZE + (CELL_SIZE - PLAYER_SIZE);
    expect(player.style.left).toBe(`${expectedX}px`);
    expect(player.style.top).toBe(`${expectedY}px`);
  });

  it('엔티티가 게임 화면에 렌더링된다 (player_spawn 제외)', () => {
    const entities = [
      { entityId: 'player_spawn', x: 0, y: 0 },
      { entityId: 'slime', x: 5, y: 5 },
      { entityId: 'coin', x: 7, y: 3 },
    ];
    startGameWithDefaults({}, entities);
    renderPlayMode();

    expect(screen.getByTestId('game-entity-slime')).toBeDefined();
    expect(screen.getByTestId('game-entity-coin')).toBeDefined();
    expect(screen.queryByTestId('game-entity-player_spawn')).toBeNull();
  });

  it('에디터로 돌아가기 버튼이 있다', () => {
    startGameWithDefaults();
    renderPlayMode();
    const btn = screen.getByTestId('back-to-editor');
    expect(btn).toBeDefined();
    expect(btn.textContent).toBe('에디터로 돌아가기');
  });

  it('에디터로 돌아가기 클릭 시 게임이 종료된다', () => {
    startGameWithDefaults();
    renderPlayMode();

    fireEvent.click(screen.getByTestId('back-to-editor'));
    expect(useGameStore.getState().isPlaying).toBe(false);
    expect(useGameStore.getState().gameState).toBeNull();
  });

  it('키보드 입력으로 input 상태가 변경된다', () => {
    startGameWithDefaults();
    renderPlayMode();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(useGameStore.getState().input.left).toBe(true);

    fireEvent.keyUp(window, { key: 'ArrowLeft' });
    expect(useGameStore.getState().input.left).toBe(false);

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(useGameStore.getState().input.right).toBe(true);

    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(useGameStore.getState().input.jump).toBe(true);
  });
});
