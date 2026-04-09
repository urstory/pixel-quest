import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LevelEditor from '../../frontend/src/editors/LevelEditor';
import { useLevelStore } from '../../frontend/src/stores/levelStore';
import { useEntityStore, resetEntityId } from '../../frontend/src/stores/entityStore';
import { useGameStore } from '../../frontend/src/stores/gameStore';

function renderEditor() {
  return render(
    <MemoryRouter>
      <LevelEditor />
    </MemoryRouter>,
  );
}

describe('LevelEditor - 플레이 버튼', () => {
  beforeEach(() => {
    useLevelStore.setState({ selectedTileId: null, tiles: {} });
    useEntityStore.setState({
      selectedEntityType: null,
      entities: {},
      selectedEntityId: null,
    });
    useGameStore.setState({
      isPlaying: false,
      gameState: null,
      input: { left: false, right: false, jump: false },
    });
    resetEntityId();
  });

  it('레벨 에디터 상단에 플레이 버튼이 있다', () => {
    renderEditor();
    const btn = screen.getByTestId('play-button');
    expect(btn).toBeDefined();
    expect(btn.textContent).toBe('플레이');
  });

  it('플레이 버튼 클릭 시 게임 뷰로 전환된다', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('play-button'));

    expect(useGameStore.getState().isPlaying).toBe(true);
    expect(screen.getByTestId('play-mode')).toBeDefined();
    expect(screen.queryByTestId('level-editor')).toBeNull();
  });

  it('플레이 모드에서 에디터로 돌아가기 클릭 시 에디터가 다시 표시된다', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('play-button'));

    expect(screen.getByTestId('play-mode')).toBeDefined();

    fireEvent.click(screen.getByTestId('back-to-editor'));
    expect(screen.getByTestId('level-editor')).toBeDefined();
    expect(screen.queryByTestId('play-mode')).toBeNull();
  });

  it('플레이 시 배치된 타일이 게임에 전달된다', () => {
    useLevelStore.getState().selectTile('grass');
    useLevelStore.getState().placeTile(0, 11);
    useLevelStore.getState().placeTile(1, 11);

    renderEditor();
    fireEvent.click(screen.getByTestId('play-button'));

    const gameState = useGameStore.getState().gameState;
    expect(gameState).not.toBeNull();
    expect(gameState!.tiles['0,11']).toBeDefined();
    expect(gameState!.tiles['1,11']).toBeDefined();
  });

  it('플레이 시 배치된 엔티티가 게임에 전달된다', () => {
    useEntityStore.getState().selectEntityType('player_spawn');
    useEntityStore.getState().placeEntity(2, 10);
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(5, 5);

    renderEditor();
    fireEvent.click(screen.getByTestId('play-button'));

    const gameState = useGameStore.getState().gameState;
    expect(gameState).not.toBeNull();
    // player_spawn is used for player position, removed from entities
    expect(gameState!.entities.find((e) => e.entityId === 'slime')).toBeDefined();
  });
});
